import { linearWgsl } from "../lib/colour.js";
import { float, wgslArray } from "../lib/wgsl.js";
import { BEAT, FRAMES, INK, MOVE, PHASES, SWATCHES, WHITE } from "../theme.js";

/**
 * The day clock and its palette. A phase holds from its beat until a hard edge sweeps the next
 * one in across the last `wipe` frames before the next beat, so each beat lands on a whole phase.
 */
export const CLOCK = /* wgsl */ `
const FRAMES: f32 = ${float(FRAMES)};
const BEAT: f32 = ${float(BEAT)};
const WIPE: f32 = ${float(MOVE.wipe)};
const TAU: f32 = 6.2831853;
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};

${wgslArray(
  "PALETTE",
  "vec3<f32>",
  PHASES.flatMap((phase) => SWATCHES.map((swatch) => linearWgsl(phase[swatch]))),
)}

// day runs 0 to 1 from noon; local counts frames since the last beat.
struct Clock { frame: f32, day: f32, beat: u32, local: f32 }

fn clock() -> Clock {
  let f = f32(lumen.frame % u32(FRAMES));
  let beat = u32(floor(f / BEAT));
  return Clock(f, f / FRAMES, beat, f - f32(beat) * BEAT);
}

fn swatch(phase: u32, i: u32) -> vec3<f32> {
  return PALETTE[(phase % PHASES) * SWATCHES + i];
}

// How far the next phase's edge has swept, 0 before the wipe and 1 once it has crossed the frame.
fn wipe(c: Clock) -> f32 {
  let t = clamp((c.local - (BEAT - WIPE) + 1.0) / WIPE, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

// Coverage of a shape at signed distance d, for an edge a pixel wide.
fn cover(d: f32) -> f32 {
  return clamp(0.5 - d, 0.0, 1.0);
}
`;
