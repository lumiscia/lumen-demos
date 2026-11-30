import { PLOT } from "../layout.js";
import { f32, vec2 } from "../lib/wgsl.js";
import { STROKE } from "../theme.js";

/** The graph paper under everything and the plot's axes, with a tick at every grid line. */
export const axesWgsl = /* wgsl */ `
const AXIS: vec2<f32> = ${vec2(PLOT.origin)};
const AXIS_END: f32 = ${f32(PLOT.end)};
const AXIS_REACH: f32 = ${f32(PLOT.reach)};
const STEP: f32 = ${f32(PLOT.grid)};
const GRID_W: f32 = ${f32(STROKE.grid)};
const AXIS_W: f32 = ${f32(STROKE.axis)};
const TICK: f32 = ${f32(STROKE.tick)};

fn grid(s: vec2<f32>, px: f32) -> f32 {
  let d = abs(fract((s - AXIS) / STEP + 0.5) - 0.5) * STEP;
  return cover(min(d.x, d.y) - 0.5 * GRID_W, px);
}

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
`;
