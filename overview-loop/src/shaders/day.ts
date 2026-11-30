import { colourTable, f32, lab } from "../lib/wgsl.js";
import { DAY, PHASES, SWATCHES, WIPE, WIPE_SLANT } from "../theme.js";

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
 * The day clock and the paper's colours through it. Halfway between two phases the next one's
 * colours wipe across the screen behind a leaning edge, so a pixel is in one phase or the next
 * and never in a blend of the two.
 */
export const dayWgsl = /* wgsl */ `
${oklabWgsl}

const DAY: f32 = ${f32(DAY)};
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}
const WIPE: f32 = ${f32(WIPE)};
const WIPE_SLANT: f32 = ${f32(WIPE_SLANT)};

${colourTable(
  "PALETTE",
  PHASES.flatMap((phase) => SWATCHES.map((swatch) => lab(phase[swatch]))),
)}

// The phase a pixel's frame is in, the one after it, and how much of the pixel the next one's
// wipe covers.
struct Day { now: u32, next: u32, wipe: f32 }

// The day at \`frame\` for the screen pixel at \`screen\`, \`px\` screen pixels across.
fn day_at(frame: f32, screen: vec2<f32>, px: f32) -> Day {
  let q = (frame - DAY * floor(frame / DAY)) / (DAY / f32(PHASES));
  let now = u32(floor(q)) % PHASES;
  let margin = 0.5 * H * WIPE_SLANT + 4.0;
  let edge = mix(-margin, W + margin, smoothstep(0.5 - 0.5 * WIPE, 0.5 + 0.5 * WIPE, fract(q)));
  let wipe = cover(screen.x + (screen.y - 0.5 * H) * WIPE_SLANT - edge, px);
  return Day(now, (now + 1u) % PHASES, wipe);
}

fn tone(day: Day, swatch: u32) -> vec3<f32> {
  let now = PALETTE[day.now * SWATCHES + swatch];
  let next = PALETTE[day.next * SWATCHES + swatch];
  return oklab_to_linear(mix(now, next, day.wipe));
}
`;
