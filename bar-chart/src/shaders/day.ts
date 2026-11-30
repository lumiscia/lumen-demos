import { f32, rgb, table } from "../lib/wgsl.js";
import { PHASES, SWATCHES } from "../theme.js";
import { BEAT, DAY, WIPE } from "../timing.js";

/**
 * The day clock and its palette. A phase holds from its beat until the next one sweeps in over the
 * last `WIPE` frames before the next beat, so each beat lands on a whole phase.
 */
export const dayWgsl = /* wgsl */ `
const DAY: f32 = ${f32(DAY)};
const BEAT: f32 = ${f32(BEAT)};
const WIPE: f32 = ${f32(WIPE)};
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}

${table(
  "PALETTE",
  "vec3<f32>",
  PHASES.flatMap((phase) => SWATCHES.map((swatch) => rgb(phase[swatch]))),
)}

// How far through the day it is from noon, 0 to 1, the beat it is in and the frames since it.
struct Day { t: f32, beat: u32, local: f32 }

fn day_at(frame: u32) -> Day {
  let f = f32(frame % u32(DAY));
  let beat = u32(floor(f / BEAT));
  return Day(f / DAY, beat, f - f32(beat) * BEAT);
}

fn swatch(phase: u32, i: u32) -> vec3<f32> {
  return PALETTE[(phase % PHASES) * SWATCHES + i];
}

// How far the next phase has swept in, 0 before the wipe and 1 on the frame before the beat.
fn wipe(day: Day) -> f32 {
  return smoothstep(0.0, 1.0, (day.local - (BEAT - WIPE - 1.0)) / WIPE);
}
`;
