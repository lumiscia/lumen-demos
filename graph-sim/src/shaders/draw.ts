import { f32 } from "../lib/wgsl.js";
import { H, W } from "../theme.js";

/** The canvas and the distance helpers every part draws with. */
export const drawWgsl = /* wgsl */ `
const W: f32 = ${f32(W)};
const H: f32 = ${f32(H)};
const TAU: f32 = 6.2831853;

// How much of a pixel \`px\` wide a shape covers, from its signed distance: negative inside.
fn cover(sd: f32, px: f32) -> f32 {
  return clamp(0.5 - sd / px, 0.0, 1.0);
}

fn segment(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
  let ab = b - a;
  let h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  return length(p - a - ab * h);
}
`;
