import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { Hex } from "../theme.js";
import type { Layer, Raster } from "./layers.js";

/**
 * Prints the picture in three inks: its sRGB brightness, stretched between `range.x` and `range.y`
 * and bent by `range.z`, runs from `shadow` through `mid` to `light`. A positive `key.y` also
 * cuts the dark away, fading alpha in between `key.x` and `key.y`, and `edge` fades alpha out
 * over that share of the picture at its borders.
 */
const shader = wgslShader({
  uniforms: {
    shadow: "vec3<f32>",
    mid: "vec3<f32>",
    light: "vec3<f32>",
    range: "vec3<f32>",
    key: "vec2<f32>",
    edge: "f32",
  },
  shader: /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let source = textureLoad(input0, vec2<i32>(id.xy), 0);
  let rgb = lumen_linear_to_srgb(source.rgb / max(source.a, 0.0001));
  let v = dot(rgb, vec3<f32>(0.2126, 0.7152, 0.0722));
  let span = max(uniforms.range.y - uniforms.range.x, 0.001);
  let t = pow(clamp((v - uniforms.range.x) / span, 0.0, 1.0), max(uniforms.range.z, 0.01));
  let lo = lumen_linear_to_srgb(uniforms.shadow);
  let mid = lumen_linear_to_srgb(uniforms.mid);
  let hi = lumen_linear_to_srgb(uniforms.light);
  let c = select(mix(mid, hi, t * 2.0 - 1.0), mix(lo, mid, t * 2.0), t < 0.5);
  var alpha = source.a;
  if (uniforms.key.y > 0.0) { alpha *= smoothstep(uniforms.key.x, uniforms.key.y, v); }
  if (uniforms.edge > 0.0) {
    let uv = (vec2<f32>(id.xy) + 0.5) / vec2<f32>(textureDimensions(input0));
    let border = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    alpha *= smoothstep(0.0, uniforms.edge, border);
  }
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(c) * alpha, alpha));
}
`,
});

export interface Inks {
  readonly shadow: Hex;
  readonly mid: Hex;
  readonly light: Hex;
}

export interface PrintOptions {
  /** Black point, white point and gamma of the brightness before it is inked. */
  readonly range?: readonly [number, number, number];
  readonly key?: readonly [number, number];
  readonly edge?: number;
}

export const print = (source: Raster, inks: Inks, options: PrintOptions = {}): Layer =>
  n.wgsl_shader({
    ...shader.node({
      ...inks,
      range: options.range ?? [0.04, 0.92, 1],
      key: options.key ?? [0, 0],
      edge: options.edge ?? 0,
    }).params,
    source,
  });
