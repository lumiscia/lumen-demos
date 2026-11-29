import { SETS, SLOTS } from "../data.js";
import { linearWgsl } from "../lib/colour.js";
import { float, wgslArray } from "../lib/wgsl.js";
import { BARS, CHART, MOVE } from "../theme.js";

const count = BARS.length;

/**
 * The bars, each a block whose top and right side run back up to the right. At each beat every bar
 * springs to its new height and slot, leaning into the move. A bar climbing the ranking lifts clear
 * over the others on a longer shadow; a falling one sinks and slides under. Bars are drawn lowest
 * first, each as a hard ink shadow, an ink outline and its three faces.
 */
export const CHART_WGSL = /* wgsl */ `
const BARS: u32 = ${count}u;
const SETS: u32 = ${SETS.length}u;
${wgslArray("VALUES", "f32", SETS.flat().map(float))}
${wgslArray("SLOTS", "f32", SLOTS.flat().map(float))}
${wgslArray(
  "TOPS",
  "vec3<f32>",
  BARS.map((bar) => linearWgsl(bar.top)),
)}
${wgslArray(
  "FRONTS",
  "vec3<f32>",
  BARS.map((bar) => linearWgsl(bar.front)),
)}
${wgslArray(
  "SIDES",
  "vec3<f32>",
  BARS.map((bar) => linearWgsl(bar.side)),
)}
const LEFT: f32 = ${float(CHART.left)};
const PITCH: f32 = ${float(CHART.pitch)};
const HALF_WIDTH: f32 = ${float(CHART.width / 2)};
const TALLEST: f32 = ${float(CHART.tallest)};
const DEPTH: vec2<f32> = vec2<f32>(${float(CHART.depth.x)}, ${float(-CHART.depth.y)});
const FOOT: f32 = 4.0;
const OUTLINE: f32 = ${float(CHART.outline)};
const SHADOW: f32 = ${float(CHART.shadow)};
const LIFT: f32 = ${float(CHART.lift)};
const MOVE: f32 = ${float(MOVE.frames)};
const STAGGER: f32 = ${float(MOVE.stagger)};

struct Bar { x: f32, h: f32, scale: f32, shadow: f32, lean: f32, layer: f32 }
var<private> bars: array<Bar, ${count}>;
var<private> order: array<u32, ${count}>;

// A spring from 0 to 1 over u in [0, 1] that leaves and lands at rest; w sets the overshoot.
fn spring(u: f32, w: f32) -> f32 {
  let t = clamp(u, 0.0, 1.0);
  let e = (1.0 - t) * (1.0 - t) * (1.0 - t);
  return 1.0 - e * (cos(w * t) + 3.0 / w * sin(w * t));
}

fn move_bars(c: Clock) {
  let was = ((c.beat + SETS - 1u) % SETS) * BARS;
  let now = (c.beat % SETS) * BARS;
  for (var i = 0u; i < BARS; i++) {
    let s0 = SLOTS[was + i];
    let s1 = SLOTS[now + i];
    let u = (c.local - STAGGER * s1) / MOVE;
    let x = LEFT + PITCH * mix(s0, s1, spring(u, 4.5));
    let h = TALLEST * mix(VALUES[was + i], VALUES[now + i], spring(u - 2.0 / MOVE, 6.5));
    let speed = (spring(u + 0.01, 4.5) - spring(u - 0.01, 4.5)) * 50.0 * (s1 - s0);
    let hump = smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(0.45, 0.8, u));
    let lift = clamp((s1 - s0) / 3.0, -1.0, 1.0) * hump;
    let up = max(lift, 0.0);
    let down = max(-lift, 0.0);
    bars[i] = Bar(
      x,
      h,
      1.0 + 0.08 * up - 0.06 * down,
      SHADOW + LIFT * up - SHADOW * 0.75 * down,
      -clamp(0.018 * speed, -0.1, 0.1),
      (s1 - s0) * hump + x * 1e-4,
    );
    order[i] = i;
  }
  for (var i = 1u; i < BARS; i++) {
    let k = order[i];
    var j = i;
    while (j > 0u && bars[order[j - 1u]].layer > bars[k].layer) {
      order[j] = order[j - 1u];
      j--;
    }
    order[j] = k;
  }
}

// Signed distance to a convex polygon of six points.
fn hexagon(p: vec2<f32>, points: array<vec2<f32>, 6>) -> f32 {
  var v = points;
  var d = dot(p - v[0], p - v[0]);
  var s = 1.0;
  var j = 5u;
  for (var i = 0u; i < 6u; i++) {
    let e = v[j] - v[i];
    let w = p - v[i];
    let b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    let c = vec3<bool>(p.y >= v[i].y, (p.y < v[j].y), (e.x * w.y > e.y * w.x));
    if (all(c) || all(!c)) { s = -s; }
    j = i;
  }
  return s * sqrt(d);
}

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
fn local(b: Bar, q: vec2<f32>) -> vec2<f32> {
  let pivot = vec2<f32>(sign(b.lean) * HALF_WIDTH * b.scale, 0.0);
  let r = q - vec2<f32>(b.x, BASE) - pivot;
  let turned = vec2<f32>(cos(b.lean) * r.x + sin(b.lean) * r.y, -sin(b.lean) * r.x + cos(b.lean) * r.y);
  return (turned + pivot) / b.scale;
}

fn draw_bars(colour_in: vec3<f32>, q: vec2<f32>) -> vec3<f32> {
  var colour = colour_in;
  let normal = normalize(vec2<f32>(-DEPTH.y, DEPTH.x));
  for (var k = 0u; k < BARS; k++) {
    let i = order[k];
    let b = bars[i];
    let shade = silhouette(local(b, q - b.shadow), b.h) * b.scale;
    colour = mix(colour, INK, cover(shade - OUTLINE));
    let p = local(b, q);
    let d = silhouette(p, b.h) * b.scale;
    colour = mix(colour, INK, cover(d - OUTLINE));
    let edge = dot(p - vec2<f32>(HALF_WIDTH, -b.h), normal) * b.scale;
    var face = FRONTS[i];
    face = mix(face, TOPS[i], cover(max((p.y + b.h) * b.scale, edge)));
    face = mix(face, SIDES[i], cover(max((HALF_WIDTH - p.x) * b.scale, -edge)));
    colour = mix(colour, face, cover(d));
  }
  return colour;
}

// The baseline across the frame along the bars' feet, with a tick under every slot.
fn draw_axis(colour_in: vec3<f32>, q: vec2<f32>) -> vec3<f32> {
  var colour = mix(colour_in, INK, cover(abs(q.y - BASE) - 5.0));
  let slot = clamp(round((q.x - LEFT) / PITCH), 0.0, f32(BARS - 1u));
  let t = abs(q - vec2<f32>(LEFT + slot * PITCH, BASE + 20.0)) - vec2<f32>(4.0, 18.0);
  return mix(colour, INK, cover(length(max(t, vec2<f32>(0.0))) + min(max(t.x, t.y), 0.0)));
}
`;
