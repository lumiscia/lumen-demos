import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";

/**
 * Lights a flat picture as if it were inflated: input1's alpha, blurred, is its height, so the
 * middle domes up and the edges roll away. Light comes from the upper left, with a specular spot
 * and a dark rim underneath.
 */
const shade = wgslShader({
  uniforms: { relief: "f32", shine: "f32" },
  shader: /* wgsl */ `
fn height(p: vec2<f32>) -> f32 {
  return sqrt(clamp(textureSampleLevel(input1, input_sampler, p / lumen.resolution, 0.0).a, 0.0, 1.0));
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let colour = textureSampleLevel(input0, input_sampler, p / lumen.resolution, 0.0);
  if (colour.a <= 0.0) { textureStore(output, vec2<i32>(id.xy), vec4<f32>(0.0)); return; }
  let e = 3.0;
  let dx = height(p + vec2<f32>(e, 0.0)) - height(p - vec2<f32>(e, 0.0));
  let dy = height(p + vec2<f32>(0.0, e)) - height(p - vec2<f32>(0.0, e));
  let normal = normalize(vec3<f32>(-dx * uniforms.relief, -dy * uniforms.relief, 1.0));
  let light = normalize(vec3<f32>(-0.55, -0.6, 0.6));
  let diffuse = max(dot(normal, light), 0.0);
  let half_way = normalize(light + vec3<f32>(0.0, 0.0, 1.0));
  let specular = pow(max(dot(normal, half_way), 0.0), 48.0) * uniforms.shine;
  let lit = colour.rgb * (0.28 + 0.95 * diffuse) + vec3<f32>(specular) * colour.a;
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lit, colour.a));
}
`,
});

/** `source` lit as a soft solid, using `shape`'s alpha as its height. */
export const puff = (
  source: NodeValue<"raster">,
  shape: NodeValue<"raster">,
  relief = 26,
  shine = 0.9,
) =>
  n.wgsl_shader({
    ...shade.node({ relief, shine }).params,
    source: [source, n.blur({ radius: 46, source: shape })],
  });
