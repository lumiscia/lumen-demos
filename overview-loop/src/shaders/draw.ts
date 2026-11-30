import { rgb } from "../lib/wgsl.js";
import { INK } from "../theme.js";

/**
 * Coverage, ink-outlined fills and the signed distances every part is drawn with. Distances are
 * in world pixels, negative inside, and `px` is the size of one output pixel in the same units.
 */
export const drawWgsl = /* wgsl */ `
const PI: f32 = 3.1415927;
const TAU: f32 = 6.2831853;
const INK: vec3<f32> = ${rgb(INK)};

// How much of a pixel a shape covers, from its signed distance.
fn cover(sd: f32, px: f32) -> f32 {
  return clamp(0.5 - sd / px, 0.0, 1.0);
}

// A filled shape with an ink outline \`ink\` wide round it.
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

// The angle of \`p\` counted on from \`start\`, from 0 up to a full turn.
fn angle_after(p: vec2<f32>, start: f32) -> f32 {
  let a = atan2(p.y, p.x) - start;
  return a - TAU * floor(a / TAU);
}

// A regular polygon of \`n\` sides reaching \`r\` at its corners, one corner at angle \`a\`.
fn polygon(p: vec2<f32>, n: f32, r: f32, a: f32) -> f32 {
  let an = PI / n;
  let q0 = turn(p, a - an);
  let q = turn(q0, 2.0 * an * floor((atan2(q0.y, q0.x) + an) / (2.0 * an)));
  let apothem = r * cos(an);
  let half_side = r * sin(an);
  return length(q - vec2<f32>(apothem, clamp(q.y, -half_side, half_side))) * sign(q.x - apothem);
}

// A gear of \`teeth\` teeth \`depth\` deep round a pitch circle of radius \`r\`, turned by \`a\`.
fn gear(p: vec2<f32>, teeth: f32, r: f32, depth: f32, a: f32) -> f32 {
  let sector = TAU / teeth;
  let q0 = turn(p, a);
  let q = turn(q0, round(atan2(q0.y, q0.x) / sector) * sector);
  let width = 0.27 * sector * r;
  let tooth = rounded(q - vec2<f32>(r, 0.0), vec2<f32>(depth, width), 0.35 * width);
  return min(length(p) - (r - 0.6 * depth), tooth);
}
`;
