import { SLOTS } from "../data.js";
import { OUTLINE_POINTS, STROKE, TRAIL } from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * The flower and the chain of circles drawing it. A workgroup works out the outline and the
 * chain's joints once, into shared memory, and each pixel then measures itself against them.
 * The outline starts at the tip and runs back round the flower; the flower is filled even-odd,
 * so its loops cut holes, and its line swells over the trail behind the tip.
 */
export const FIGURE_WGSL = /* wgsl */ `
const POINTS: u32 = ${OUTLINE_POINTS}u;
const TRAIL: f32 = ${float(TRAIL)};
const TRAIL_HEAD: f32 = ${float(STROKE.trailHead)};
const TRAIL_TAIL: f32 = ${float(STROKE.trailTail)};
const RING_W: f32 = ${float(STROKE.ring)};
const ARM_W: f32 = ${float(STROKE.arm)};
const JOINT: f32 = ${float(STROKE.joint)};
const ORIGIN: f32 = ${float(STROKE.origin)};
const TIP: f32 = ${float(STROKE.tip)};
const RIM: f32 = ${float(STROKE.rim)};

var<workgroup> outline: array<vec2<f32>, ${OUTLINE_POINTS}>;
var<workgroup> joints: array<vec2<f32>, ${SLOTS.length + 1}>;

fn share(local: u32, shape: Shape) {
  for (var k = local; k < POINTS; k += 64u) {
    outline[k] = flower(shape, shape.angle - TAU * f32(k) / f32(POINTS));
  }
  if (local == 0u) {
    var at = CENTRE;
    joints[0] = at;
    for (var j = 0u; j < SLOTS; j++) {
      let z = term(shape, j, shape.angle);
      at += RADIUS * vec2<f32>(z.x, -z.y);
      joints[j + 1u] = at;
    }
  }
}

// How much of a pixel the flower's fill and the trail cover.
struct Figure { fill: f32, trail: f32 }

fn figure(s: vec2<f32>, px: f32) -> Figure {
  if (length(s - CENTRE) > RADIUS + TRAIL_HEAD + 2.0 * px) { return Figure(0.0, 0.0); }
  var nearest = 1e9;
  var trail = 1e9;
  var inside = false;
  for (var i = 0u; i < POINTS; i++) {
    let a = outline[i];
    let b = outline[(i + 1u) % POINTS];
    let ab = b - a;
    let h = clamp(dot(s - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    let d = length(s - a - ab * h);
    nearest = min(nearest, d);
    let u = (f32(i) + h) / f32(POINTS) / TRAIL;
    trail = min(trail, d - 0.5 * mix(TRAIL_HEAD, TRAIL_TAIL, min(u, 1.0)));
    if ((a.y > s.y) != (b.y > s.y) && s.x < a.x + (s.y - a.y) * ab.x / ab.y) { inside = !inside; }
  }
  return Figure(cover(select(nearest, -nearest, inside), px), cover(trail, px));
}

fn rings(colour: vec3<f32>, shape: Shape, s: vec2<f32>, px: f32) -> vec3<f32> {
  var out = colour;
  for (var j = 0u; j < SLOTS; j++) {
    let d = abs(length(s - joints[j]) - RADIUS * shape.r[j]) - 0.5 * RING_W;
    out = mix(out, COLOUR[j], cover(d, px));
  }
  return out;
}

fn chain(colour: vec3<f32>, s: vec2<f32>, px: f32) -> vec3<f32> {
  var out = colour;
  for (var j = 0u; j < SLOTS; j++) {
    out = mix(out, WHITE, cover(segment(s, joints[j], joints[j + 1u]) - 0.5 * ARM_W, px));
  }
  out = mix(out, WHITE, cover(length(s - CENTRE) - ORIGIN, px));
  for (var j = 1u; j < SLOTS; j++) {
    out = mix(out, WHITE, cover(length(s - joints[j]) - JOINT, px));
  }
  return out;
}

// A red dot rimmed in white, at the tip and where its height meets the plot's axis.
fn tip(colour: vec3<f32>, s: vec2<f32>, at: vec2<f32>, px: f32) -> vec3<f32> {
  let d = length(s - at);
  return mix(mix(colour, WHITE, cover(d - TIP - RIM, px)), RED, cover(d - TIP, px));
}
`;
