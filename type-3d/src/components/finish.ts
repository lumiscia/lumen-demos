import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { Raster } from "./sky.js";

/** Soft grain over the whole picture. */
const finishShader = wgslShader({
  uniforms: { grain: "f32" },
  shader: /* wgsl */ `
fn hash3(p: vec3<f32>) -> f32 {
  var q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let c = textureLoad(input0, vec2<i32>(id.xy), 0);
  let g = hash3(vec3<f32>(p, f32(lumen.frame) * 7.0)) + hash3(vec3<f32>(p.yx + 17.0, f32(lumen.frame) * 3.0)) - 1.0;
  var colour = lumen_linear_to_srgb(max(c.rgb, vec3<f32>(0.0)));
  colour = colour + g * uniforms.grain * (0.6 + 0.4 * (1.0 - colour));
  colour = lumen_srgb_to_linear(clamp(colour, vec3<f32>(0.0), vec3<f32>(1.0)));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});

export function finish(picture: Raster): Raster {
  return n.wgsl_shader({
    ...finishShader.node({ grain: 0.045 }).params,
    source: picture,
  });
}
