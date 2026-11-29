import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import { FALL } from "../island/land.js";
import { OKLAB_WGSL } from "../lib/colour.js";
import type { Raster } from "../scenes/diorama.js";
import { FRAMES } from "../theme.js";
import { paletteWgsl } from "./palette.js";

/** The light a face needs to be half lit, and fully lit, and how far either side of each it dithers. */
const SHADE = 0.22;
const LIT = 0.6;
const DITHER = 0.06;
/** Down a fall, in world units, from one streak to the next, and the streaks that pass in a loop. */
const STREAK = 0.3;
const FLOWS = 40;
/** How far down a fall, as a share of its length, it starts to break into drops. */
const MIST = 0.55;
/** The share of the loop at which it is noon, the day palette at its height and the sun overhead. */
const NOON = 0;

/**
 * Paints the diorama as pixel art from its two small renders: `input0` names each pixel's
 * material, `input1` is the light falling on it. Each material has three tones, in shadow, half
 * lit and lit, and a face dithers between two only where its light is near the step between them.
 * The palette moves through the day's hours as the loop goes round. Falls streak downward and
 * break into drops below the island, pools glint, and the sky is banded, starred at night and
 * crossed by the sun and the moon. A line of ink rings the island's silhouette.
 */
const pixelShader = wgslShader({
  shader: /* wgsl */ `
${OKLAB_WGSL}
${paletteWgsl()}

const FRAMES: f32 = ${FRAMES}.0;
const TAU: f32 = 6.2831853;
const SHADE_AT: f32 = ${SHADE};
const LIT_AT: f32 = ${LIT};
const DITHER: f32 = ${DITHER};
const FALL: f32 = ${FALL};
const STREAK: f32 = ${STREAK};
const FLOWS: f32 = ${FLOWS}.0;
const MIST: f32 = ${MIST};
const NOON: f32 = ${NOON};

// The phase is how far through the loop the frame is, and the day how far through it from noon,
// with dusk at a quarter, midnight at a half and dawn at three quarters.
struct Clock { early: u32, late: u32, blend: f32, phase: f32, day: f32 }

fn clock() -> Clock {
  let phase = f32(lumen.frame % u32(FRAMES)) / FRAMES;
  let day = fract(phase - NOON + 1.0);
  let at = day * f32(HOURS);
  let early = u32(floor(at)) % HOURS;
  let t = fract(at);
  let eased = t * t * (3.0 - 2.0 * t);
  return Clock(early, (early + 1u) % HOURS, mix(t, eased, 0.75), phase, day);
}

fn tone(c: Clock, i: u32) -> vec3<f32> {
  return oklab_to_linear(mix(PALETTE[c.early * SWATCHES + i], PALETTE[c.late * SWATCHES + i], c.blend));
}

// A window is lit or it isn't: it changes hour through a dither, never through the colours between.
fn window(c: Clock, p: vec2<i32>) -> vec3<f32> {
  let hour = select(c.early, c.late, c.blend > bayer(p));
  return oklab_to_linear(PALETTE[hour * SWATCHES + M_WINDOW * 3u + 1u]);
}

fn bayer(p: vec2<i32>) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[u32((p.y & 3) * 4 + (p.x & 3))] + 0.5) / 16.0;
}

fn hash(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}

fn key(p: vec2<i32>) -> vec4<f32> {
  let size = vec2<i32>(textureDimensions(input0));
  return textureLoad(input0, clamp(p, vec2<i32>(0), size - 1), 0);
}

fn material(k: vec4<f32>) -> u32 {
  if (k.a < 0.5) { return 0u; }
  return u32(round(k.r / k.a * 16.0));
}

fn shows(p: vec2<i32>, k: vec4<f32>) -> bool {
  let m = material(k);
  if (m == 0u) { return false; }
  if (m != M_FALL) { return true; }
  let along = k.g / k.a;
  return along < MIST || bayer(p) > (along - MIST) / (1.0 - MIST);
}

fn fall(c: Clock, k: vec4<f32>) -> vec3<f32> {
  let along = k.g / k.a;
  let lane = floor(k.b / k.a * 4.0);
  let flow = fract(along * FALL / STREAK - c.phase * FLOWS + hash(vec2<f32>(lane, 3.0)));
  var band = 1u;
  if (flow < 0.22 || along < 0.04) { band = 2u; } else if (flow > 0.84) { band = 0u; }
  return tone(c, M_FALL * 3u + band);
}

fn surface(c: Clock, p: vec2<i32>, k: vec4<f32>, light: f32) -> vec3<f32> {
  let m = material(k);
  if (m == M_WINDOW) { return window(c, p); }
  if (m == M_FALL) { return fall(c, k); }
  let d = (bayer(p) - 0.5) * 2.0 * DITHER;
  let band = select(0u, 1u, light + d > SHADE_AT) + select(0u, 1u, light + d > LIT_AT);
  if (m == M_WATER && band > 0u) {
    let step = floor(c.phase * 36.0);
    if (hash(vec2<f32>(p) + step * 7.13) > 0.93) { return tone(c, SPARKLE); }
  }
  return tone(c, m * 3u + band);
}

fn sky(c: Clock, p: vec2<i32>) -> vec3<f32> {
  let size = vec2<f32>(textureDimensions(input0));
  let q = vec2<f32>(p) + 0.5;
  let y = q.y / size.y;
  let band = clamp(floor(y * 4.0 + (bayer(p) - 0.5) * 0.7), 0.0, 3.0);
  var colour = tone(c, SKY0 + u32(band));
  let night = smoothstep(0.1, 0.75, -cos(TAU * c.day));
  let h = hash(q * 1.37 + 0.21);
  if (h > 0.978 && y < 0.8) {
    let order = fract(h * 91.7);
    let twinkle = sin(TAU * (c.phase * 3.0 + order));
    if (night > 0.12 + order * 0.75 && twinkle > -0.55) { colour = tone(c, STAR); }
  }
  // The sun and the moon ride opposite ends of an ellipse round the island, overhead at noon and
  // midnight, setting on the right at dusk and dawn. Its top is above the frame, so neither
  // passes close over the tower.
  let turn = TAU * (0.25 - c.day);
  let arc = vec2<f32>(cos(turn), -sin(turn)) * size * vec2<f32>(0.46, 0.85);
  let centre = size * vec2<f32>(0.5, 0.7);
  let sun = floor(centre + arc) + 0.5;
  let moon = floor(centre - arc) + 0.5;
  if (length(q - sun) < 4.6) { colour = tone(c, SUN); }
  if (length(q - moon) < 4.1 && length(q - moon - vec2<f32>(2.0, -1.5)) > 3.4) {
    colour = tone(c, MOON);
  }
  return colour;
}

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<i32>(id.xy);
  let c = clock();
  let k = key(p);
  var colour: vec3<f32>;
  if (shows(p, k)) {
    colour = surface(c, p, k, textureLoad(input1, p, 0).r);
  } else {
    colour = sky(c, p);
    let around = array<vec2<i32>, 4>(vec2<i32>(1, 0), vec2<i32>(-1, 0), vec2<i32>(0, 1), vec2<i32>(0, -1));
    for (var i = 0; i < 4; i++) {
      let q = p + around[i];
      let n = key(q);
      if (shows(q, n) && material(n) != M_FALL) { colour = tone(c, INK); }
    }
  }
  textureStore(output, p, vec4<f32>(colour, 1.0));
}
`,
});

/** The diorama painted as pixel art, at the size of its renders. */
export function pixelArt(key: Raster, light: Raster): Raster {
  return n.wgsl_shader({ ...pixelShader.node().params, source: [key, light] });
}
