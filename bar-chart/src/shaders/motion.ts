import { SETS, SLOTS } from "../data.js";
import { f32, table } from "../lib/wgsl.js";
import { CHART } from "../layout.js";
import { BARS } from "../theme.js";
import { MOVE } from "../timing.js";

/**
 * Where every bar is on a frame. At each beat every bar springs from the last set's slot and
 * height to this one's, staggered left to right by its new slot, and leans into the slide. A bar
 * climbing the ranking lifts clear over the others on a longer shadow; a falling one shrinks and
 * slides under. The bars are kept in the order they draw in, lowest first.
 */
export const motionWgsl = /* wgsl */ `
const BAR_COUNT: u32 = ${BARS.length}u;
const SET_COUNT: u32 = ${SETS.length}u;
${table("VALUES", "f32", SETS.flat().map(f32))}
${table("SLOTS", "f32", SLOTS.flat().map(f32))}
const LEFT: f32 = ${f32(CHART.left)};
const PITCH: f32 = ${f32(CHART.pitch)};
const TALLEST: f32 = ${f32(CHART.tallest)};
const SHADOW: f32 = ${f32(CHART.shadow)};
const LIFT: f32 = ${f32(CHART.lift)};
const MOVE: f32 = ${f32(MOVE.frames)};
const STAGGER: f32 = ${f32(MOVE.stagger)};
const HEIGHT_LAG: f32 = ${f32(MOVE.heightLag)};
// Spring stiffness of the slide and of the height: higher overshoots more often.
const SLIDE_SPRING: f32 = 4.5;
const HEIGHT_SPRING: f32 = 6.5;
// Radians a bar leans per slot per move of speed, and the most it leans.
const LEAN: f32 = 0.018;
const MAX_LEAN: f32 = 0.1;
// Slots a bar must climb or fall to lift or sink all the way.
const FULL_LIFT: f32 = 3.0;

// x: its foot's middle; h: its height; layer: lower draws first.
struct Bar { x: f32, h: f32, scale: f32, shadow: f32, lean: f32, layer: f32 }

var<private> bars: array<Bar, BAR_COUNT>;
var<private> order: array<u32, BAR_COUNT>;

// A spring from 0 to 1 over t in [0, 1] that leaves and lands at rest; w sets the overshoot.
fn spring(u: f32, w: f32) -> f32 {
  let t = clamp(u, 0.0, 1.0);
  let e = (1.0 - t) * (1.0 - t) * (1.0 - t);
  return 1.0 - e * (cos(w * t) + 3.0 / w * sin(w * t));
}

// The spring's rate of change over t.
fn spring_rate(u: f32, w: f32) -> f32 {
  let t = clamp(u, 0.0, 1.0);
  return (1.0 - t) * (1.0 - t) * ((9.0 / w + (1.0 - t) * w) * sin(w * t) + 3.0 * t * cos(w * t));
}

fn bar_at(i: u32, day: Day) -> Bar {
  let was = ((day.beat + SET_COUNT - 1u) % SET_COUNT) * BAR_COUNT + i;
  let now = (day.beat % SET_COUNT) * BAR_COUNT + i;
  let start = SLOTS[was];
  let slide = SLOTS[now] - start;
  let u = (day.local - STAGGER * SLOTS[now]) / MOVE;
  let x = LEFT + PITCH * (start + slide * spring(u, SLIDE_SPRING));
  let h = TALLEST * mix(VALUES[was], VALUES[now], spring(u - HEIGHT_LAG / MOVE, HEIGHT_SPRING));
  let speed = slide * spring_rate(u, SLIDE_SPRING);
  let hump = smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(0.45, 0.8, u));
  let lift = clamp(slide / FULL_LIFT, -1.0, 1.0) * hump;
  let up = max(lift, 0.0);
  let down = max(-lift, 0.0);
  return Bar(
    x,
    h,
    1.0 + 0.08 * up - 0.06 * down,
    SHADOW + LIFT * up - 0.75 * SHADOW * down,
    -clamp(LEAN * speed, -MAX_LEAN, MAX_LEAN),
    slide * hump + x * 1e-4,
  );
}

fn move_bars(day: Day) {
  for (var i = 0u; i < BAR_COUNT; i++) {
    bars[i] = bar_at(i, day);
    var j = i;
    while (j > 0u && bars[order[j - 1u]].layer > bars[i].layer) {
      order[j] = order[j - 1u];
      j--;
    }
    order[j] = i;
  }
}
`;
