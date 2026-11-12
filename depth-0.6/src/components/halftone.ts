import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";

/**
 * Prints the picture as a grid of round dots, each as wide as the picture is bright there and
 * in its colour. `angle` turns the grid; `mix` fades back to the picture underneath.
 */
const dots = wgslShader({
  uniforms: { cell: "f32", angle: "f32", gain: "f32", mix: "f32" },
  shader: /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  let p = vec2<f32>(id.xy) + 0.5;
  let cell = max(uniforms.cell, 2.0);
  let c = cos(uniforms.angle);
  let s = sin(uniforms.angle);
  let turn = mat2x2<f32>(c, -s, s, c);
  let q = turn * (p - res * 0.5);
  let centre = transpose(turn) * ((floor(q / cell) + 0.5) * cell) + res * 0.5;
  let sample = textureSampleLevel(input0, input_sampler, centre / res, 0.0);
  let bright = clamp(max(max(sample.r, sample.g), sample.b) * uniforms.gain, 0.0, 1.0);
  let d = length(q - (floor(q / cell) + 0.5) * cell) / (0.5 * cell);
  let a = (1.0 - smoothstep(sqrt(bright) - 0.08, sqrt(bright), d)) * step(0.03, bright);
  let peak = max(max(sample.r, sample.g), max(sample.b, 0.0001));
  let dot_colour = sample.rgb / peak;
  let base = textureSampleLevel(input0, input_sampler, p / res, 0.0);
  let out = mix(vec4<f32>(dot_colour * a, a), base, uniforms.mix);
  textureStore(output, vec2<i32>(id.xy), out);
}
`,
});

export type HalftoneOptions = Parameters<typeof dots.node>[0];

export const halftone = (source: NodeValue<"raster">, options: HalftoneOptions) =>
  n.wgsl_shader({ ...dots.node(options).params, source });
