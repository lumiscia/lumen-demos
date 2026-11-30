import { labWgsl, linearWgsl, oklab, OKLAB_WGSL } from "../lib/colour.js";
import { DAY, H, INK, PHASES, SWATCHES, W, WHITE, WIPE, WIPE_SLANT } from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * The day clock, its palette and the drawing helpers every part shares. Halfway between two
 * phases the next one's colours wipe across the screen behind a leaning edge, so a pixel is in
 * one phase or the next and never in a blend of the two.
 */
export const CLOCK = /* wgsl */ `
${OKLAB_WGSL}

const W: f32 = ${float(W)};
const H: f32 = ${float(H)};
const DAY: f32 = ${float(DAY)};
const PI: f32 = 3.1415927;
const TAU: f32 = 6.2831853;
const PHASES: u32 = ${PHASES.length}u;
const SWATCHES: u32 = ${SWATCHES.length}u;
${SWATCHES.map((swatch, i) => `const ${swatch.toUpperCase()}: u32 = ${i}u;`).join("\n")}
const WIPE: f32 = ${float(WIPE)};
const WIPE_SLANT: f32 = ${float(WIPE_SLANT)};
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};

var<private> PALETTE: array<vec3<f32>, ${PHASES.length * SWATCHES.length}> = array<vec3<f32>, ${PHASES.length * SWATCHES.length}>(
${PHASES.flatMap((phase) => SWATCHES.map((swatch) => `  ${labWgsl(oklab(phase[swatch]))}`)).join(",\n")}
);

// The phase a frame is in, the one after it, and how far through it the frame is.
struct Clock { now: u32, next: u32, t: f32 }

fn clock_at(frame: f32) -> Clock {
  let f = frame - DAY * floor(frame / DAY);
  let q = f / (DAY / f32(PHASES));
  let now = u32(floor(q)) % PHASES;
  return Clock(now, (now + 1u) % PHASES, fract(q));
}

// How much of a screen pixel the next phase's wipe covers.
fn wiped(c: Clock, screen: vec2<f32>, px: f32) -> f32 {
  let margin = 0.5 * H * WIPE_SLANT + 4.0;
  let edge = mix(-margin, W + margin, smoothstep(0.5 - 0.5 * WIPE, 0.5 + 0.5 * WIPE, c.t));
  return cover(screen.x + (screen.y - 0.5 * H) * WIPE_SLANT - edge, px);
}

fn tone(c: Clock, wipe: f32, i: u32) -> vec3<f32> {
  return oklab_to_linear(mix(PALETTE[c.now * SWATCHES + i], PALETTE[c.next * SWATCHES + i], wipe));
}

// How much of a pixel a shape covers, from its signed distance: negative inside.
fn cover(sd: f32, px: f32) -> f32 {
  return clamp(0.5 - sd / px, 0.0, 1.0);
}

// A filled shape with an ink outline of \`ink\` round it.
fn paint(under: vec3<f32>, colour: vec3<f32>, sd: f32, ink: f32, px: f32) -> vec3<f32> {
  return mix(mix(under, INK, cover(sd - ink, px)), colour, cover(sd, px));
}

fn segment(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let ab = b - a;
  let h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  return length(p - a - ab * h);
}

fn rounded(p: vec2<f32>, half: vec2<f32>, r: f32) -> f32 {
  let q = abs(p) - half + r;
  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn turn(p: vec2<f32>, a: f32) -> vec2<f32> {
  let c = cos(a);
  let s = sin(a);
  return vec2<f32>(c * p.x + s * p.y, -s * p.x + c * p.y);
}

// A regular polygon of \`n\` sides reaching \`r\` at its corners, one corner at angle \`a\`.
fn polygon(p: vec2<f32>, n: f32, r: f32, a: f32) -> f32 {
  let an = PI / n;
  let q0 = turn(p, a - an);
  let bn = 2.0 * an * floor((atan2(q0.y, q0.x) + an) / (2.0 * an));
  let q = turn(q0, bn);
  let apothem = r * cos(an);
  let he = r * sin(an);
  return length(q - vec2<f32>(apothem, clamp(q.y, -he, he))) * sign(q.x - apothem);
}

// A gear of \`teeth\` round a pitch circle of radius \`r\`, turned by \`a\`.
fn gear(p: vec2<f32>, teeth: f32, r: f32, depth: f32, a: f32) -> f32 {
  let sector = TAU / teeth;
  let q0 = turn(p, a);
  let k = round(atan2(q0.y, q0.x) / sector);
  let q = turn(q0, k * sector);
  let width = 0.27 * sector * r;
  let tooth = rounded(q - vec2<f32>(r, 0.0), vec2<f32>(depth, width), 0.35 * width);
  return min(length(p) - (r - 0.6 * depth), tooth);
}
`;
