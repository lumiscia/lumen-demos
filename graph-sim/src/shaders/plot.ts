import { TERMS } from "../data.js";
import { f32, table } from "../lib/wgsl.js";
import { STROKE } from "../theme.js";
import { SCROLL } from "../timing.js";

/**
 * The plot of the tip's height through time. At the height axis it is the tip's height now, and
 * a pixel further right is a frame further back, as the flower was then, so it scrolls right and
 * each morph runs off along it. Under it, each plotted circle draws its own share in its own
 * colour, rising out of the time axis as it grows. A dashed line runs from the tip to the axis.
 */
export const plotWgsl = /* wgsl */ `
const SCROLL: f32 = ${f32(SCROLL)};
const WAVE_W: f32 = ${f32(STROKE.wave)};
const PART_W: f32 = ${f32(STROKE.part)};
const DASH_W: f32 = ${f32(STROKE.dash)};
const DASH_ON: f32 = ${f32(STROKE.dashOn)};
const DASH_OFF: f32 = ${f32(STROKE.dashOff)};

${table(
  "PLOTTED",
  "bool",
  TERMS.map((term) => String(term.plotted)),
)}

// Each circle's share of the tip's height \`back\` frames ago, down from the time axis in output
// pixels, and the height itself.
struct Heights { parts: array<f32, ${TERMS.length}>, sum: f32 }

fn heights(frame: f32, back: f32) -> Heights {
  let shape = shape_at(frame - back);
  var out: Heights;
  for (var j = 0u; j < TERMS; j++) {
    out.parts[j] = -RADIUS * term(shape, j, shape.angle).y;
    out.sum += out.parts[j];
  }
  return out;
}

// The signed distance across a plotted line from its height here and a pixel either side.
fn across(s: vec2<f32>, y: f32, left: f32, right: f32) -> f32 {
  let slope = (right - left) * 0.5;
  return (s.y - AXIS.y - y) / sqrt(1.0 + slope * slope);
}

// How much of a pixel the height's line, the area between it and the time axis, and each
// circle's share cover.
struct Wave { line: f32, area: f32, parts: array<f32, ${TERMS.length}> }

fn wave(frame: f32, s: vec2<f32>, px: f32) -> Wave {
  var out: Wave;
  if (s.x < AXIS.x - WAVE_W || s.x > AXIS_END + WAVE_W) { return out; }
  let back = (s.x - AXIS.x) / SCROLL;
  let here = heights(frame, back);
  let left = heights(frame, back - 1.0 / SCROLL);
  let right = heights(frame, back + 1.0 / SCROLL);
  let ends = max(AXIS.x - s.x, s.x - AXIS_END);
  for (var j = 0u; j < TERMS; j++) {
    if (!PLOTTED[j]) { continue; }
    let g = across(s, here.parts[j], left.parts[j], right.parts[j]);
    out.parts[j] = cover(max(abs(g) - 0.5 * PART_W, ends), px);
  }
  let g = across(s, here.sum, left.sum, right.sum);
  let above = here.sum < 0.0;
  let area = max(max(select(g, -g, above), select(AXIS.y - s.y, s.y - AXIS.y, above)), ends);
  out.line = cover(max(abs(g) - 0.5 * WAVE_W, ends), px);
  out.area = cover(area, px);
  return out;
}

// A dashed line from the tip across to the height axis, its dashes fixed to the axis.
fn dashes(s: vec2<f32>, tip: vec2<f32>, px: f32) -> f32 {
  let run = DASH_ON + DASH_OFF;
  let k = clamp(floor((AXIS.x - s.x) / run), 0.0, floor((AXIS.x - tip.x) / run));
  let start = AXIS.x - k * run;
  let end = max(start - DASH_ON, tip.x);
  if (end >= start) { return 0.0; }
  return cover(segment(s, vec2<f32>(start, tip.y), vec2<f32>(end, tip.y)) - 0.5 * DASH_W, px);
}
`;
