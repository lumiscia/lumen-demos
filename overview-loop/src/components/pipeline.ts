import { nodes as n, wgslShader, type NodeValue } from "@lumiscia/lumen-shared";
import { CLOCK } from "../shaders/clock.js";
import { FLOW } from "../shaders/flow.js";
import { NODES_WGSL } from "../shaders/nodes.js";
import { WORK_WGSL } from "../shaders/work.js";
import { H, INK, W } from "../theme.js";

export type Raster = NodeValue<"raster">;

const MAIN = /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let f = loop_frame();
  let c = clock_at(f);
  let unit = W / f32(size.x);
  let screen = (vec2<f32>(id.xy) + 0.5) * unit;
  let world = vec2<f32>(camera_x(f), LOOK_Y) + (screen - 0.5 * vec2<f32>(W, H)) / ZOOM;
  let px = unit / ZOOM;
  let wipe = wiped(c, screen, px);

  var colour = tone(c, wipe, GROUND);
  colour = mix(colour, tone(c, wipe, GRID), grid(world, px));
  colour = ruler(colour, c, wipe, world, px);
  let j = i32(floor(world.x / SPACING));
  colour = wire(colour, world, j, f, px);
  colour = node(colour, world, i32(round(world.x / SPACING)), f, px);
  colour = work_layer(colour, world, f, px);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`;

const shader = wgslShader({
  shader: [CLOCK, FLOW, NODES_WGSL, WORK_WGSL, MAIN].join("\n"),
});

/** The pipeline on its graph paper, seen through the tracking camera. */
export function pipeline(): Raster {
  const canvas = n.background({ width: W, height: H, paint: INK });
  return n.wgsl_shader({ ...shader.node().params, source: canvas });
}
