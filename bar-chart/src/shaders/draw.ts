import { rgb } from "../lib/wgsl.js";
import { INK, WHITE } from "../theme.js";

/** The constants and distance helpers every part draws with. */
export const drawWgsl = /* wgsl */ `
const TAU: f32 = 6.2831853;
const INK: vec3<f32> = ${rgb(INK)};
const WHITE: vec3<f32> = ${rgb(WHITE)};

// How much of a pixel \`px\` wide a shape covers, from its signed distance: negative inside.
fn cover(sd: f32, px: f32) -> f32 {
  return clamp(0.5 - sd / px, 0.0, 1.0);
}

fn rotate(v: vec2<f32>, a: f32) -> vec2<f32> {
  return vec2<f32>(cos(a) * v.x - sin(a) * v.y, sin(a) * v.x + cos(a) * v.y);
}

fn box(p: vec2<f32>, half: vec2<f32>) -> f32 {
  let d = abs(p) - half;
  return length(max(d, vec2<f32>(0.0))) + min(max(d.x, d.y), 0.0);
}

// Signed distance to a convex hexagon.
fn hexagon(p: vec2<f32>, points: array<vec2<f32>, 6>) -> f32 {
  // Copied into a var, which WGSL can index at run time.
  var v = points;
  var d = dot(p - v[0], p - v[0]);
  var s = 1.0;
  var j = 5u;
  for (var i = 0u; i < 6u; i++) {
    let e = v[j] - v[i];
    let w = p - v[i];
    let b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    let c = vec3<bool>(p.y >= v[i].y, (p.y < v[j].y), e.x * w.y > e.y * w.x);
    if (all(c) || all(!c)) { s = -s; }
    j = i;
  }
  return s * sqrt(d);
}
`;
