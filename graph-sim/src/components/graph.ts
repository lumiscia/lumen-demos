import { nodes as n, wgslShader, type NodeValue } from "@lumiscia/lumen-shared";
import { CLOCK } from "../shaders/clock.js";
import { FIGURE_WGSL } from "../shaders/figure.js";
import { PLOT_WGSL } from "../shaders/plot.js";
import { SERIES_WGSL } from "../shaders/series.js";
import { H, INK, W } from "../theme.js";

export type Raster = NodeValue<"raster">;

const MAIN = /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(
  @builtin(global_invocation_id) id: vec3<u32>,
  @builtin(local_invocation_index) local: u32,
) {
  let c = clock_at(f32(lumen.frame));
  let shape = shape_at(c.frame);
  share(local, shape);
  workgroupBarrier();

  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let px = W / f32(size.x);
  let s = (vec2<f32>(id.xy) + 0.5) * px;
  let wipe = wiped(c, s, px);
  let head = joints[SLOTS];

  var colour = tone(c, wipe, GROUND);
  colour = mix(colour, tone(c, wipe, GRID), grid(s, px));
  let w = wave(c, s, px);
  colour = mix(colour, tone(c, wipe, AREA), w.area);
  for (var j = 0u; j < SLOTS; j++) { colour = mix(colour, COLOUR[j], w.parts[j]); }
  let f = figure(s, px);
  colour = mix(colour, tone(c, wipe, PETALS), f.fill);
  colour = mix(colour, WHITE, axes(s, px));
  colour = mix(colour, WHITE, dashes(s, head, px));
  colour = mix(colour, tone(c, wipe, LIGHT), w.line);
  colour = rings(colour, shape, s, px);
  colour = mix(colour, tone(c, wipe, LIGHT), f.trail);
  colour = chain(colour, s, px);
  colour = tip(colour, s, head, px);
  colour = tip(colour, s, vec2<f32>(AXIS.x, head.y), px);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`;

const shader = wgslShader({
  shader: [CLOCK, SERIES_WGSL, FIGURE_WGSL, PLOT_WGSL, MAIN].join("\n"),
});

/** The flower, its chain of circles and the plot of its height, drawn at the output's size. */
export function graph(): Raster {
  const canvas = n.background({ width: W, height: H, paint: INK });
  return n.wgsl_shader({ ...shader.node().params, source: canvas });
}
