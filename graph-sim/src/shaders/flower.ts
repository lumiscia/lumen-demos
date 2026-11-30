import { FLOWER } from "../layout.js";
import { f32 } from "../lib/wgsl.js";
import { STROKE } from "../theme.js";

/**
 * The flower the tip draws. A workgroup works out its outline once, into shared memory, and each
 * pixel then measures itself against it. The outline starts at the tip and runs back round the
 * flower; the flower is filled even-odd, so its loops cut holes, and its line swells over the
 * trail behind the tip.
 */
export const flowerWgsl = /* wgsl */ `
const POINTS: u32 = ${FLOWER.points}u;
const TRAIL: f32 = ${f32(FLOWER.trail)};
const TRAIL_HEAD: f32 = ${f32(STROKE.trailHead)};
const TRAIL_TAIL: f32 = ${f32(STROKE.trailTail)};

var<workgroup> outline: array<vec2<f32>, ${FLOWER.points}>;

fn share_outline(local: u32, shape: Shape) {
  for (var k = local; k < POINTS; k += GROUP_SIZE) {
    outline[k] = tip_at(shape, shape.angle - TAU * f32(k) / f32(POINTS));
  }
}

// How much of a pixel the flower's fill and its line cover.
struct Flower { fill: f32, line: f32 }

fn flower(s: vec2<f32>, px: f32) -> Flower {
  if (length(s - CENTRE) > RADIUS + TRAIL_HEAD + 2.0 * px) { return Flower(0.0, 0.0); }
  var nearest = 1e9;
  var line = 1e9;
  var inside = false;
  for (var i = 0u; i < POINTS; i++) {
    let a = outline[i];
    let b = outline[(i + 1u) % POINTS];
    let ab = b - a;
    let h = clamp(dot(s - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    let d = length(s - a - ab * h);
    nearest = min(nearest, d);
    let u = (f32(i) + h) / f32(POINTS) / TRAIL;
    line = min(line, d - 0.5 * mix(TRAIL_HEAD, TRAIL_TAIL, min(u, 1.0)));
    if ((a.y > s.y) != (b.y > s.y) && s.x < a.x + (s.y - a.y) * ab.x / ab.y) { inside = !inside; }
  }
  return Flower(cover(select(nearest, -nearest, inside), px), cover(line, px));
}
`;
