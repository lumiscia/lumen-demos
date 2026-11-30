import { f32, lab, table } from "../lib/wgsl.js";
import { WIPE_SLANT } from "../layout.js";
import { PHASES, SWATCHES } from "../theme.js";
import { DAY, PHASE_FRAMES, WIPE } from "../timing.js";

/** Oklab to linear sRGB, for colours mixed in Oklab. */
const oklabWgsl = /* wgsl */ `
fn oklab_to_linear(c: vec3<f32>) -> vec3<f32> {
  let l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  let m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  let s = c.x - 0.0894841775 * c.y - 1.291485548 * c.z;
  let l3 = l * l * l;
  let m3 = m * m * m;
  let s3 = s * s * s;
  return max(vec3<f32>(
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ), vec3<f32>(0.0));
}
`;

/**
 * The day clock and the colours that follow it. The palette holds every phase's swatches in
 * Oklab, a phase after another. Halfway between two phases the next one's colours wipe across the
 * frame behind a leaning edge, so a pixel is in one phase or the next and never in a blend.
 */
export const dayWgsl = /* wgsl */ `
${oklabWgsl}

const DAY: f32 = ${f32(DAY)};
const PHASE_FRAMES: f32 = ${f32(PHASE_FRAMES)};
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}
const WIPE: f32 = ${f32(WIPE)};
const WIPE_SLANT: f32 = ${f32(WIPE_SLANT)};

${table(
  "PALETTE",
  "vec3<f32>",
  PHASES.flatMap((phase) => SWATCHES.map((swatch) => lab(phase[swatch]))),
)}

// The frame within the day, the phase it is in, the one after, and how far through it it is.
struct Day { frame: f32, now: u32, next: u32, t: f32 }

fn day_at(frame: f32) -> Day {
  let f = frame - DAY * floor(frame / DAY);
  let q = f / PHASE_FRAMES;
  let now = u32(floor(q)) % PHASES;
  return Day(f, now, (now + 1u) % PHASES, fract(q));
}

// 0 until the change into the next phase starts, 1 once it is done; it takes \`span\` of a
// phase, centred halfway through it.
fn change(day: Day, span: f32) -> f32 {
  return smoothstep(0.5 - 0.5 * span, 0.5 + 0.5 * span, day.t);
}

// How much of a pixel the next phase's wipe covers.
fn wiped(day: Day, s: vec2<f32>, px: f32) -> f32 {
  let margin = 0.5 * H * WIPE_SLANT + 4.0;
  let edge = mix(-margin, W + margin, change(day, WIPE));
  return cover(s.x + (s.y - 0.5 * H) * WIPE_SLANT - edge, px);
}

fn tone(day: Day, wipe: f32, swatch: u32) -> vec3<f32> {
  let now = PALETTE[day.now * SWATCHES + swatch];
  let next = PALETTE[day.next * SWATCHES + swatch];
  return oklab_to_linear(mix(now, next, wipe));
}
`;
