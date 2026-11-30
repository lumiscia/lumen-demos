import { f32, vec2 } from "../lib/wgsl.js";
import { CHART } from "../layout.js";

/** The baseline across the frame along the bars' feet, with a tick under every slot. */
export const axisWgsl = /* wgsl */ `
const AXIS: f32 = ${f32(CHART.axis)};
const TICK: vec2<f32> = ${vec2([CHART.tick.width, CHART.tick.length])};
const TICK_DROP: f32 = ${f32(CHART.tick.drop)};

fn draw_axis(colour_in: vec3<f32>, q: vec2<f32>, px: f32) -> vec3<f32> {
  let colour = mix(colour_in, INK, cover(abs(q.y - BASE) - AXIS, px));
  let slot = clamp(round((q.x - LEFT) / PITCH), 0.0, f32(BAR_COUNT - 1u));
  let tick = box(q - vec2<f32>(LEFT + slot * PITCH, BASE + TICK_DROP), TICK);
  return mix(colour, INK, cover(tick, px));
}
`;
