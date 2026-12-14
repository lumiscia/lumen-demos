import { wgslShader } from "@lumiscia/lumen-shared";

import { axesWgsl } from "./axes.js";
import { chainWgsl } from "./chain.js";
import { dayWgsl } from "./day.js";
import { drawWgsl } from "./draw.js";
import { flowerWgsl } from "./flower.js";
import { plotWgsl } from "./plot.js";
import { seriesWgsl } from "./series.js";

/**
 * Draws the whole frame: each workgroup shares out the flower's outline and the chain's joints,
 * then each pixel paints the graph paper, the plot, the flower and the chain over one another.
 */
const mainWgsl = /* wgsl */ `
const GROUP_SIZE: u32 = 64u;

@compute @workgroup_size(8, 8, 1)
fn cs_main(
  @builtin(global_invocation_id) id: vec3<u32>,
  @builtin(local_invocation_index) local: u32,
) {
  let day = day_at(f32(lumen.frame));
  let shape = shape_at(day.frame);
  share_outline(local, shape);
  share_joints(local, shape);
  workgroupBarrier();

  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let px = 1.0 / lumen.render_scale;
  let s = (vec2<f32>(id.xy) + 0.5) * px;
  let wipe = wiped(day, s, px);
  let tip = joints[TERMS];

  var colour = tone(day, wipe, GROUND);
  colour = mix(colour, tone(day, wipe, GRID), grid(s, px));
  let w = wave(day.frame, s, px);
  colour = mix(colour, tone(day, wipe, AREA), w.area);
  for (var j = 0u; j < TERMS; j++) { colour = mix(colour, TERM_COLOUR[j], w.parts[j]); }
  let f = flower(s, px);
  colour = mix(colour, tone(day, wipe, PETALS), f.fill);
  colour = mix(colour, WHITE, axes(s, px));
  colour = mix(colour, WHITE, dashes(s, tip, px));
  colour = mix(colour, tone(day, wipe, LIGHT), w.line);
  colour = rings(colour, shape, s, px);
  colour = mix(colour, tone(day, wipe, LIGHT), f.line);
  colour = arms(colour, s, px);
  colour = marker(colour, s, tip, px);
  colour = marker(colour, s, vec2<f32>(AXIS.x, tip.y), px);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`;

export const graphShader = wgslShader({
  name: "graph",
  shader: [drawWgsl, dayWgsl, seriesWgsl, flowerWgsl, chainWgsl, axesWgsl, plotWgsl, mainWgsl].join(
    "\n",
  ),
});
