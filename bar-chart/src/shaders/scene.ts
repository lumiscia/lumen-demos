import { wgslShader } from "@lumiscia/lumen-shared";

import { f32, vec2 } from "../lib/wgsl.js";
import { TILT } from "../layout.js";
import { SPLIT } from "../theme.js";
import { axisWgsl } from "./axis.js";
import { backdropWgsl } from "./backdrop.js";
import { barsWgsl } from "./bars.js";
import { dayWgsl } from "./day.js";
import { drawWgsl } from "./draw.js";
import { motionWgsl } from "./motion.js";

/**
 * Draws the whole frame, tilted about the chart's middle: the backdrop, the bars and the axis. The
 * canvas runs `SPLIT` pixels past the frame on either side, so the colour split has colour at the
 * edges.
 */
const mainWgsl = /* wgsl */ `
const SPLIT: f32 = ${f32(SPLIT)};
const PIVOT: vec2<f32> = ${vec2(TILT.pivot)};

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let px = 1.0 / lumen.render_scale;
  let s = (vec2<f32>(id.xy) + 0.5) * px - vec2<f32>(SPLIT, 0.0);
  let day = day_at(lumen.frame);
  move_bars(day);
  let tilt = ${f32(TILT.rest)} + ${f32(TILT.rock)} * sin(TAU * day.t + ${f32(TILT.phase)});
  let q = PIVOT + rotate(s - PIVOT, tilt);
  let colour = draw_axis(draw_bars(backdrop(day, q, px), q, px), q, px);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`;

export const sceneShader = wgslShader({
  name: "bar_chart",
  shader: [drawWgsl, dayWgsl, motionWgsl, barsWgsl, axisWgsl, backdropWgsl, mainWgsl].join("\n"),
});
