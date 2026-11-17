import { nodes as n, wgslShader, type NodeSource } from "@lumiscia/lumen-shared";

import type { Hex, Palette } from "../theme.js";
import type { Layer } from "./bubble.js";

const vec = (hex: Hex): string => {
  const value = Number.parseInt(hex.slice(1, 7), 16);
  const channels = [value >> 16, value >> 8, value].map((c) => ((c & 255) / 255).toFixed(4));
  return `vec3<f32>(${channels.join(", ")})`;
};

/**
 * The ground: a field of dots on the palette's ground, in its deep colour, that swell into its
 * ink where input0 holds type, with input2's red painted in the accent and its green in the
 * second colour. `stage` counts palettes: between two whole numbers the next palette, with
 * input1's type, spreads from `centre` behind a ring of swollen dots.
 */
function shader(palettes: readonly Palette[]) {
  const table = palettes
    .flatMap((p) => [p.ground, p.deep, p.ink, p.accent, p.second])
    .map(vec)
    .join(",\n    ");
  const size = palettes.length * 5;
  return wgslShader({
    uniforms: {
      stage: "f32",
      centre: "vec2<f32>",
      cell: "f32",
      angle: "f32",
      drift: "vec2<f32>",
      beat: "f32",
      seed: "f32",
    },
    shader: /* wgsl */ `
fn hash(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
fn colour(k: i32, slot: i32) -> vec3<f32> {
  var table = array<vec3<f32>, ${size}>(
    ${table}
  );
  return lumen_srgb_to_linear(table[clamp(k, 0, ${palettes.length - 1}) * 5 + slot]);
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  let p = vec2<f32>(id.xy) + 0.5;
  let k = i32(floor(uniforms.stage));
  let f = uniforms.stage - floor(uniforms.stage);
  let moving = step(0.0001, f);
  let far = max(
    max(distance(uniforms.centre, vec2<f32>(0.0)), distance(uniforms.centre, vec2<f32>(res.x, 0.0))),
    max(distance(uniforms.centre, vec2<f32>(0.0, res.y)), distance(uniforms.centre, res)),
  );
  let front = f * (far + 360.0);

  let cell = max(uniforms.cell, 4.0);
  let c = cos(uniforms.angle);
  let s = sin(uniforms.angle);
  let turn = mat2x2<f32>(c, -s, s, c);
  let q = turn * (p - res * 0.5) + uniforms.drift;
  let index = floor(q / cell);
  let local = q - (index + 0.5) * cell;
  let centre = transpose(turn) * ((index + 0.5) * cell - uniforms.drift) + res * 0.5;

  let near = distance(centre, uniforms.centre);
  let crossed = moving * step(near, front);
  let passed = moving * (1.0 - smoothstep(front - 3.0, front + 3.0, distance(p, uniforms.centre)));

  let uv = centre / res;
  let word = mix(
    textureSampleLevel(input0, input_sampler, uv, 0.0).a,
    textureSampleLevel(input1, input_sampler, uv, 0.0).a,
    crossed,
  );

  let breathe = 0.5 + 0.5 * cos(6.2831853 * uniforms.beat);
  let swell = moving * exp(-pow((near - front) / 150.0, 2.0));
  let wave = 0.5 + 0.5 * sin(centre.x * 0.0041 + centre.y * 0.0023 + uniforms.beat * 0.5)
    * sin(centre.y * 0.0031 - centre.x * 0.0012 - uniforms.beat * 0.37);
  var radius = 0.12 + 0.16 * wave + 0.025 * breathe;
  radius = mix(radius, 0.4 + 0.03 * breathe, word);
  radius = min(radius + 0.3 * swell, 0.5);
  let d = length(local) / cell;
  let aa = 0.9 / cell;
  let dot_a = 1.0 - smoothstep(radius - aa, radius + aa, d);

  let ground = mix(colour(k, 0), colour(k + 1, 0), passed);
  let deep = mix(colour(k, 1), colour(k + 1, 1), crossed);
  let ink = mix(colour(k, 2), colour(k + 1, 2), crossed);
  var out = mix(ground, mix(deep, ink, word), dot_a);

  let art = textureSampleLevel(input2, input_sampler, p / res, 0.0);
  out = mix(out, mix(colour(k, 3), colour(k + 1, 3), passed), clamp(art.r, 0.0, 1.0));
  out = mix(out, mix(colour(k, 4), colour(k + 1, 4), passed), clamp(art.g, 0.0, 1.0));

  let grain = (hash(p + vec2<f32>(uniforms.seed * 17.0, uniforms.seed * 5.0)) - 0.5) * 0.05;
  let printed = clamp(lumen_linear_to_srgb(out) + grain, vec3<f32>(0.0), vec3<f32>(1.0));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(printed), 1.0));
}
`,
  });
}

export type HalftoneOptions = NonNullable<Parameters<ReturnType<typeof shader>["node"]>[0]>;

export interface HalftoneSources {
  /** White type in the current palette's word, and in the next one's. */
  readonly word: NodeSource<"raster">;
  readonly next: NodeSource<"raster">;
  /** Red for the accent and green for the second colour. */
  readonly art: NodeSource<"raster">;
}

export function halftone(
  palettes: readonly Palette[],
  sources: HalftoneSources,
  options: HalftoneOptions,
): Layer {
  return n.wgsl_shader({
    ...shader(palettes).node(options).params,
    source: [sources.word, sources.next, sources.art],
  });
}
