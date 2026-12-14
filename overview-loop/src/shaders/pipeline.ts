import { wgslShader } from "@lumiscia/lumen-shared";

import { dayWgsl } from "./day.js";
import { drawWgsl } from "./draw.js";
import { flowWgsl } from "./flow.js";
import { mechanismsWgsl } from "./mechanisms.js";
import { nodesWgsl } from "./nodes.js";
import { paperWgsl } from "./paper.js";
import { stationsWgsl } from "./stations.js";
import { wireWgsl } from "./wire.js";
import { workWgsl } from "./work.js";
import { worldWgsl } from "./world.js";

/**
 * Draws the whole film: each pixel is placed in the world through the tracking camera, then the
 * paper, the wires, the nodes and the work are painted over one another.
 */
const mainWgsl = /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let f = f32(lumen.frame);
  let screen_px = 1.0 / lumen.render_scale;
  let screen = (vec2<f32>(id.xy) + 0.5) * screen_px;
  let world = vec2<f32>(camera_x(f), LOOK_Y) + (screen - 0.5 * vec2<f32>(W, H)) / ZOOM;
  let px = screen_px / ZOOM;

  var colour = paper(day_at(f, screen, screen_px), world, px);
  colour = wire(colour, world, f, px);
  colour = node(colour, world, f, px);
  colour = work(colour, world, f, px);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`;

export const pipelineShader = wgslShader({
  name: "pipeline",
  shader: [
    worldWgsl,
    drawWgsl,
    dayWgsl,
    stationsWgsl,
    flowWgsl,
    paperWgsl,
    wireWgsl,
    nodesWgsl,
    mechanismsWgsl,
    workWgsl,
    mainWgsl,
  ].join("\n"),
});
