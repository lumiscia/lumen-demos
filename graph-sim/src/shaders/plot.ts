import { SLOTS } from "../data.js";
import { LAYOUT, STROKE } from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * The graph paper and the plot beside the flower. The plot is the tip's height through time:
 * at its axis it is the tip's height now, and a pixel further right is a frame further back,
 * as the shape was then, so it scrolls right and each morph runs off along it. Under it, the
 * fundamental and the petal term plot their own shares in their own colours, rising out of the
 * time axis as they grow.
 */
export const PLOT_WGSL = /* wgsl */ `
const AXIS: vec2<f32> = vec2<f32>(${float(LAYOUT.axis[0])}, ${float(LAYOUT.axis[1])});
const AXIS_END: f32 = ${float(LAYOUT.axisEnd)};
const AXIS_REACH: f32 = ${float(LAYOUT.axisReach)};
const SPEED: f32 = ${float(LAYOUT.speed)};
const STEP: f32 = ${float(LAYOUT.grid)};
const GRID_W: f32 = ${float(STROKE.grid)};
const AXIS_W: f32 = ${float(STROKE.axis)};
const TICK: f32 = ${float(STROKE.tick)};
const WAVE_W: f32 = ${float(STROKE.wave)};
const PART_W: f32 = ${float(STROKE.part)};
const DASH_W: f32 = ${float(STROKE.dash)};
const DASH_ON: f32 = ${float(STROKE.dashOn)};
const DASH_OFF: f32 = ${float(STROKE.dashOff)};

fn grid(s: vec2<f32>, px: f32) -> f32 {
  let d = abs(fract((s - AXIS) / STEP + 0.5) - 0.5) * STEP;
  return cover(min(d.x, d.y) - 0.5 * GRID_W, px);
}

// The axes, with a tick at every grid line along each.
fn axes(s: vec2<f32>, px: f32) -> f32 {
  var d = segment(s, AXIS, vec2<f32>(AXIS_END, AXIS.y));
  d = min(d, segment(s, AXIS - vec2<f32>(0.0, AXIS_REACH), AXIS + vec2<f32>(0.0, AXIS_REACH)));
  let along = clamp(round((s.x - AXIS.x) / STEP), 1.0, floor((AXIS_END - AXIS.x) / STEP));
  let x = AXIS.x + along * STEP;
  d = min(d, segment(s, vec2<f32>(x, AXIS.y - 0.5 * TICK), vec2<f32>(x, AXIS.y + 0.5 * TICK)));
  let up = clamp(round((s.y - AXIS.y) / STEP), -floor(AXIS_REACH / STEP), floor(AXIS_REACH / STEP));
  let y = AXIS.y + up * STEP;
  d = min(d, segment(s, vec2<f32>(AXIS.x - 0.5 * TICK, y), vec2<f32>(AXIS.x + 0.5 * TICK, y)));
  return cover(d - 0.5 * AXIS_W, px);
}

// Each circle's share of the tip's height \`back\` frames ago, down from the time axis in output
// pixels, and the height itself.
struct Heights { parts: array<f32, ${SLOTS.length}>, sum: f32 }

fn heights(frame: f32, back: f32) -> Heights {
  let shape = shape_at(frame - back);
  var out: Heights;
  for (var j = 0u; j < SLOTS; j++) {
    out.parts[j] = -RADIUS * term(shape, j, shape.angle).y;
    out.sum += out.parts[j];
  }
  return out;
}

// The signed distance across a plotted line from its height here and either side of here.
fn across(s: vec2<f32>, y: f32, left: f32, right: f32) -> f32 {
  let slope = (right - left) * 0.5;
  return (s.y - AXIS.y - y) / sqrt(1.0 + slope * slope);
}

// How much of a pixel the sum, the area between it and the time axis, and each circle's own
// wave cover.
struct Wave { line: f32, area: f32, parts: array<f32, ${SLOTS.length}> }

fn wave(c: Clock, s: vec2<f32>, px: f32) -> Wave {
  var out: Wave;
  if (s.x < AXIS.x - WAVE_W || s.x > AXIS_END + WAVE_W) { return out; }
  let back = (s.x - AXIS.x) / SPEED;
  let here = heights(c.frame, back);
  let left = heights(c.frame, back - 1.0 / SPEED);
  let right = heights(c.frame, back + 1.0 / SPEED);
  let ends = max(AXIS.x - s.x, s.x - AXIS_END);
  for (var j = 0u; j < SLOTS; j++) {
    let g = across(s, here.parts[j], left.parts[j], right.parts[j]);
    out.parts[j] = PLOTTED[j] * cover(max(abs(g) - 0.5 * PART_W, ends), px);
  }
  let g = across(s, here.sum, left.sum, right.sum);
  let above = here.sum < 0.0;
  let area = max(max(select(g, -g, above), select(AXIS.y - s.y, s.y - AXIS.y, above)), ends);
  out.line = cover(max(abs(g) - 0.5 * WAVE_W, ends), px);
  out.area = cover(area, px);
  return out;
}

// A dashed line from the tip across to the axis, the dashes fixed to the axis.
fn dashes(s: vec2<f32>, tip: vec2<f32>, px: f32) -> f32 {
  let run = DASH_ON + DASH_OFF;
  let k = clamp(floor((AXIS.x - s.x) / run), 0.0, floor((AXIS.x - tip.x) / run));
  let start = AXIS.x - k * run;
  let end = max(start - DASH_ON, tip.x);
  if (end >= start) { return 0.0; }
  return cover(segment(s, vec2<f32>(start, tip.y), vec2<f32>(end, tip.y)) - 0.5 * DASH_W, px);
}
`;
