import { f32, rgb, table, vec2 } from "../lib/wgsl.js";
import { CHART } from "../layout.js";
import { BARS } from "../theme.js";

/**
 * The bars, each a block whose top and right side run back up to the right, drawn in layer order
 * as a hard ink shadow, an ink outline and its three faces.
 */
export const barsWgsl = /* wgsl */ `
${table(
  "TOPS",
  "vec3<f32>",
  BARS.map((bar) => rgb(bar.top)),
)}
${table(
  "FRONTS",
  "vec3<f32>",
  BARS.map((bar) => rgb(bar.front)),
)}
${table(
  "SIDES",
  "vec3<f32>",
  BARS.map((bar) => rgb(bar.side)),
)}
const BASE: f32 = ${f32(CHART.base)};
const HALF_WIDTH: f32 = ${f32(CHART.width / 2)};
const DEPTH: vec2<f32> = ${vec2([CHART.depth.x, -CHART.depth.y])};
const OUTLINE: f32 = ${f32(CHART.outline)};
// How far a bar's front runs below the baseline, into the axis.
const FOOT: f32 = 4.0;

// A bar's outline in its own frame: the front from its foot to height h, swept back by DEPTH.
fn silhouette(p: vec2<f32>, h: f32) -> f32 {
  return hexagon(p, array<vec2<f32>, 6>(
    vec2<f32>(-HALF_WIDTH, FOOT),
    vec2<f32>(-HALF_WIDTH, -h),
    vec2<f32>(-HALF_WIDTH, -h) + DEPTH,
    vec2<f32>(HALF_WIDTH, -h) + DEPTH,
    vec2<f32>(HALF_WIDTH, FOOT) + DEPTH,
    vec2<f32>(HALF_WIDTH, FOOT),
  ));
}

// A point in a bar's own frame, from the middle of its foot, unscaled and untipped. A leaning bar
// tips on the foot corner it leans towards, so its other corner lifts off the baseline.
fn bar_space(b: Bar, q: vec2<f32>) -> vec2<f32> {
  let pivot = vec2<f32>(sign(b.lean) * HALF_WIDTH * b.scale, 0.0);
  return (rotate(q - vec2<f32>(b.x, BASE) - pivot, -b.lean) + pivot) / b.scale;
}

fn draw_bar(colour_in: vec3<f32>, i: u32, q: vec2<f32>, px: f32) -> vec3<f32> {
  let b = bars[i];
  let shadow = silhouette(bar_space(b, q - b.shadow), b.h) * b.scale;
  var colour = mix(colour_in, INK, cover(shadow - OUTLINE, px));
  let p = bar_space(b, q);
  let d = silhouette(p, b.h) * b.scale;
  colour = mix(colour, INK, cover(d - OUTLINE, px));
  // Distance across the diagonal where the top meets the side, positive on the side face's side.
  let ridge = dot(p - vec2<f32>(HALF_WIDTH, -b.h), normalize(vec2<f32>(-DEPTH.y, DEPTH.x))) * b.scale;
  var face = FRONTS[i];
  face = mix(face, TOPS[i], cover(max((p.y + b.h) * b.scale, ridge), px));
  face = mix(face, SIDES[i], cover(max((HALF_WIDTH - p.x) * b.scale, -ridge), px));
  return mix(colour, face, cover(d, px));
}

fn draw_bars(colour_in: vec3<f32>, q: vec2<f32>, px: f32) -> vec3<f32> {
  var colour = colour_in;
  for (var k = 0u; k < BAR_COUNT; k++) {
    colour = draw_bar(colour, order[k], q, px);
  }
  return colour;
}
`;
