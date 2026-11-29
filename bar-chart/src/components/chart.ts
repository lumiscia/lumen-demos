import { nodes as n, wgslShader, type NodeValue } from "@lumiscia/lumen-shared";
import { float } from "../lib/wgsl.js";
import { BACKDROP_WGSL } from "../shaders/backdrop.js";
import { CHART_WGSL } from "../shaders/chart.js";
import { CLOCK } from "../shaders/clock.js";
import { CHART, H, INK, SPLIT, W } from "../theme.js";

export type Raster = NodeValue<"raster">;

/**
 * The whole scene leans off level and rocks gently about the chart's middle once a loop. The canvas
 * runs `SPLIT` pixels past the frame on either side, so the RGB split has colour at the edges.
 */
const MAIN = /* wgsl */ `
const PIVOT: vec2<f32> = vec2<f32>(${float(W / 2)}, ${float(CHART.base - 200)});

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<i32>(id.xy);
  let c = clock();
  move_bars(c);
  let a = -0.05 + 0.018 * sin(TAU * c.day + 0.9);
  let r = vec2<f32>(p) + vec2<f32>(0.5 - ${float(SPLIT)}, 0.5) - PIVOT;
  let q = PIVOT + vec2<f32>(cos(a) * r.x - sin(a) * r.y, sin(a) * r.x + cos(a) * r.y);
  let colour = draw_axis(draw_bars(backdrop(c, q), q), q);
  textureStore(output, p, vec4<f32>(colour, 1.0));
}
`;

const shader = wgslShader({ shader: [CLOCK, BACKDROP_WGSL, CHART_WGSL, MAIN].join("\n") });

/** The backdrop and the bars, drawn with anti-aliased edges straight at the frame size. */
export function chart(): Raster {
  const canvas = n.background({ width: W + 2 * SPLIT, height: H, paint: INK });
  return n.wgsl_shader({ ...shader.node().params, source: canvas });
}
