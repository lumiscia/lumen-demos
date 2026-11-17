import { floor, frame, nodes as n, wgslShader, type Num } from "@lumiscia/lumen-shared";
import type { Hex } from "../theme.js";
import type { Layer, Raster } from "./layers.js";

/**
 * The last pass: soft grain of `grain` in sRGB, reshuffled with `seed`, then crop bars `bars`
 * px wide at each side in `bar`. It reads, and writes, an opaque frame.
 */
const shader = wgslShader({
  uniforms: { grain: "f32", seed: "f32", bars: "f32", bar: "vec3<f32>" },
  shader: /* wgsl */ `
fn hash(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let source = textureLoad(input0, vec2<i32>(id.xy), 0);
  let rgb = lumen_linear_to_srgb(source.rgb);
  let noise = hash(p + vec2<f32>(uniforms.seed * 37.0, uniforms.seed * 11.0)) + hash(p * 0.5 + uniforms.seed) - 1.0;
  let lift = noise * uniforms.grain * (1.0 - abs(dot(rgb, vec3<f32>(0.333)) - 0.5));
  var c = lumen_srgb_to_linear(clamp(rgb + lift, vec3<f32>(0.0), vec3<f32>(1.0)));
  let edge = min(p.x, lumen.resolution.x - p.x);
  c = mix(c, uniforms.bar, smoothstep(uniforms.bars + 0.5, uniforms.bars - 0.5, edge));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(c, 1.0));
}
`,
});

/** Grain changes every other frame, near film's rate, which also keeps the encode light. */
export const finish = (source: Raster, bars: Num, bar: Hex, grain = 0.045): Layer =>
  n.wgsl_shader({
    ...shader.node({ grain, seed: floor(frame.div(2)), bars, bar }).params,
    source,
  });
