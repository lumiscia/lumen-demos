import { labWgsl, linearWgsl, oklab, OKLAB_WGSL } from "../lib/colour.js";
import {
  FRAMES,
  GREEN,
  H,
  INK,
  MINT,
  PHASE_FRAMES,
  PHASES,
  RED,
  SKY,
  SWATCHES,
  W,
  WHITE,
  WIPE,
  WIPE_SLANT,
} from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * The day clock and its palette. The palette holds every phase's swatches in Oklab, a phase
 * after another. Halfway between two phases the next one's colours wipe across the frame behind
 * a leaning edge, so a pixel is in one phase or the next and never in a blend of the two.
 */
export const CLOCK = /* wgsl */ `
${OKLAB_WGSL}

const W: f32 = ${float(W)};
const H: f32 = ${float(H)};
const FRAMES: f32 = ${float(FRAMES)};
const PHASE_FRAMES: f32 = ${float(PHASE_FRAMES)};
const TAU: f32 = 6.2831853;
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}
const WIPE: f32 = ${float(WIPE)};
const WIPE_SLANT: f32 = ${float(WIPE_SLANT)};
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};
const RED: vec3<f32> = ${linearWgsl(RED)};
const MINT: vec3<f32> = ${linearWgsl(MINT)};
const GREEN: vec3<f32> = ${linearWgsl(GREEN)};
const SKY: vec3<f32> = ${linearWgsl(SKY)};

var<private> PALETTE: array<vec3<f32>, ${PHASES.length * SWATCHES.length}> = array<vec3<f32>, ${PHASES.length * SWATCHES.length}>(
${PHASES.flatMap((phase) => SWATCHES.map((swatch) => `  ${labWgsl(oklab(phase[swatch]))}`)).join(",\n")}
);

// The phase a frame is in, the one after it, and how far through it the frame is.
struct Clock { now: u32, next: u32, t: f32, frame: f32 }

fn clock_at(frame: f32) -> Clock {
  let f = frame - FRAMES * floor(frame / FRAMES);
  let q = f / PHASE_FRAMES;
  let now = u32(floor(q)) % PHASES;
  return Clock(now, (now + 1u) % PHASES, fract(q), f);
}

// 0 until the change into the next phase starts, 1 once it is done; it takes \`span\` of a
// phase, centred halfway through it.
fn change(c: Clock, span: f32) -> f32 {
  return smoothstep(0.5 - 0.5 * span, 0.5 + 0.5 * span, c.t);
}

// How much of a pixel the next phase's wipe covers.
fn wiped(c: Clock, s: vec2<f32>, px: f32) -> f32 {
  let margin = 0.5 * H * WIPE_SLANT + 4.0;
  let edge = mix(-margin, W + margin, change(c, WIPE));
  return cover(s.x + (s.y - 0.5 * H) * WIPE_SLANT - edge, px);
}

fn tone(c: Clock, wipe: f32, i: u32) -> vec3<f32> {
  return oklab_to_linear(mix(PALETTE[c.now * SWATCHES + i], PALETTE[c.next * SWATCHES + i], wipe));
}

// How much of a pixel a shape covers, from its signed distance: negative inside.
fn cover(sd: f32, px: f32) -> f32 {
  return clamp(0.5 - sd / px, 0.0, 1.0);
}

fn segment(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let ab = b - a;
  let h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  return length(p - a - ab * h);
}
`;
