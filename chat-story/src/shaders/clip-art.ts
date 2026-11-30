import { CLIP } from "../metrics.js";
import { FRAMES } from "../theme.js";
import { outlineWgsl } from "./forms.js";

const FLOWER = outlineWgsl({ lobes: "pointed", count: 5, depth: 0.46 });
const BLOSSOM = outlineWgsl({ lobes: "rounded", count: 6, depth: 0.5 });
const SPARK = outlineWgsl({ lobes: "pointed", count: 4, depth: 0.42 });

/**
 * The clip the reply carries, as `clip_art(s, px)` at a point `s` of the art, in art units
 * `CLIP.cols` by `CLIP.rows`, with `px` of them to a pixel: a flower turning over two rolling hills
 * under a night sky, with two small forms circling it and passing behind it across the top of their
 * orbits. Everything repeats twice a loop, and the hills roll on by whole waves. Expects the
 * palette and the forms.
 */
export const CLIP_ART_WGSL = /* wgsl */ `
const TAU: f32 = 6.2831853;
const ART: vec2<f32> = vec2<f32>(${CLIP.cols}, ${CLIP.rows});

fn hill(x: f32, level: f32, shift: f32, seed: f32) -> f32 {
  let u = TAU * (x / ART.x - shift);
  return level + 2.2 * sin(2.0 * u + seed) + 1.1 * sin(3.0 * u + 1.3 * seed);
}

fn satellite(under: vec3<f32>, s: vec2<f32>, px: f32, centre: vec2<f32>, angle: f32, i: u32, turn: f32) -> vec3<f32> {
  let at = centre + vec2<f32>(cos(angle) * 29.0, sin(angle) * 13.0);
  if (i == 0u) {
    return form(under, s, px, ${BLOSSOM}, 4.5, -2.0 * turn, at, WHITE, LIGHT, LIGHT);
  }
  return form(under, s, px, ${SPARK}, 3.6, 2.0 * turn, at, NEAR_HILL, WHITE, WHITE);
}

fn clip_art(s: vec2<f32>, px: f32) -> vec3<f32> {
  let cycle = f32(lumen.frame % ${FRAMES}u) / ${FRAMES}.0;
  let turn = TAU * 2.0 * cycle;

  var colour = SKY;
  colour = mix(colour, FAR_HILL, cover(hill(s.x, ART.y * 0.68, cycle, 0.4) - s.y, px));
  colour = mix(colour, NEAR_HILL, cover(hill(s.x, ART.y * 0.83, 2.0 * cycle, 2.1) - s.y, px));

  let centre = vec2<f32>(ART.x * 0.5, ART.y * 0.42 + 1.5 * sin(turn));
  let orbits = array<f32, 2>(turn + 1.6, -turn + 4.2);
  for (var i = 0u; i < 2u; i++) {
    if (sin(orbits[i]) < 0.0) { colour = satellite(colour, s, px, centre, orbits[i], i, turn); }
  }
  colour = form(colour, s, px, ${FLOWER}, 16.0, turn, centre, LIGHT, WHITE, RED);
  for (var i = 0u; i < 2u; i++) {
    if (sin(orbits[i]) >= 0.0) { colour = satellite(colour, s, px, centre, orbits[i], i, turn); }
  }
  return colour;
}
`;
