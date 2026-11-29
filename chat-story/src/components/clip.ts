import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import { flower, outlineWgsl, star } from "../forms.js";
import { linearWgsl } from "../lib/colour.js";
import { CELL, CLIP, CLIP_H, CLIP_W } from "../metrics.js";
import { FORMS_WGSL } from "../shaders/forms.js";
import { CLIP_SKY, FAR_HILL, FRAMES, INK, LIGHT, NEAR_HILL, RED, WHITE } from "../theme.js";
import type { Raster } from "./bubbles.js";

/**
 * The clip the reply carries, in layout units of a cell each: a star turning over two rolling
 * hills under a night sky, with two small forms circling it, passing behind it across the top of
 * their orbits. Everything repeats twice a loop, and the hills roll on by whole waves.
 */
const MAIN = /* wgsl */ `
const TAU: f32 = 6.2831853;
const SIZE: vec2<f32> = vec2<f32>(${CLIP.cols}.0, ${CLIP.rows}.0);
const PX: f32 = ${1 / CELL};
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};
const LIGHT: vec3<f32> = ${linearWgsl(LIGHT)};
const RED: vec3<f32> = ${linearWgsl(RED)};
const SKY: vec3<f32> = ${linearWgsl(CLIP_SKY)};
const FAR: vec3<f32> = ${linearWgsl(FAR_HILL)};
const NEAR: vec3<f32> = ${linearWgsl(NEAR_HILL)};

${FORMS_WGSL}

fn hill(x: f32, level: f32, shift: f32, seed: f32) -> f32 {
  let u = TAU * (x / SIZE.x - shift);
  return level + 2.2 * sin(2.0 * u + seed) + 1.1 * sin(3.0 * u + 1.3 * seed);
}

fn satellite(under: vec3<f32>, s: vec2<f32>, centre: vec2<f32>, a: f32, i: u32, turn: f32) -> vec3<f32> {
  let at = centre + vec2<f32>(cos(a) * 29.0, sin(a) * 13.0);
  if (i == 0u) {
    return form(under, s, PX, ${outlineWgsl(flower(6, 0.5))}, 4.5, -2.0 * turn, at, WHITE, LIGHT, LIGHT);
  }
  return form(under, s, PX, ${outlineWgsl(star(4, 0.42))}, 3.6, 2.0 * turn, at, NEAR, WHITE, WHITE);
}

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<i32>(id.xy);
  let s = (vec2<f32>(p) + 0.5) * PX;
  let cycle = f32(lumen.frame % ${FRAMES}u) / ${FRAMES}.0;
  let turn = TAU * 2.0 * cycle;

  var colour = SKY;
  colour = mix(colour, FAR, cover(hill(s.x, SIZE.y * 0.68, cycle, 0.4) - s.y, PX));
  colour = mix(colour, NEAR, cover(hill(s.x, SIZE.y * 0.83, 2.0 * cycle, 2.1) - s.y, PX));

  let centre = vec2<f32>(SIZE.x * 0.5, SIZE.y * 0.42 + 1.5 * sin(turn));
  let orbits = array<f32, 2>(turn + 1.6, -turn + 4.2);
  for (var i = 0u; i < 2u; i++) {
    if (sin(orbits[i]) < 0.0) { colour = satellite(colour, s, centre, orbits[i], i, turn); }
  }
  colour = form(colour, s, PX, ${outlineWgsl(star(5, 0.46))}, 16.0, turn, centre, LIGHT, WHITE, RED);
  for (var i = 0u; i < 2u; i++) {
    if (sin(orbits[i]) >= 0.0) { colour = satellite(colour, s, centre, orbits[i], i, turn); }
  }
  textureStore(output, p, vec4<f32>(colour, 1.0));
}
`;

const shader = wgslShader({ shader: MAIN });

export function clipArt(): Raster {
  const canvas = n.background({ width: CLIP_W, height: CLIP_H, paint: INK });
  return n.wgsl_shader({ ...shader.node().params, source: canvas });
}
