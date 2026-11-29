import { frame, nodes as n, wgslShader, type Num } from "@lumiscia/lumen-shared";
import { BAR, H, W } from "../theme.js";
import type { Raster } from "./sky.js";
import { moves } from "./motion.js";

/** Soft grain over the whole picture, then the crop bars at its sides. */
const finishShader = wgslShader({
  uniforms: { inset: "f32", grain: "f32", bar: "vec3<f32>" },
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
  let edge = abs(p.x - 0.5 * lumen.resolution.x) - (0.5 * lumen.resolution.x - uniforms.inset);
  let open = 1.0 - smoothstep(-0.5, 0.5, edge);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(mix(uniforms.bar, colour, open), 1.0));
}
`,
});

/** How far each side bar reaches in, for a frame of `aspect` inside the 16:9 picture. */
export const inset = (aspect: number): number => Math.max(0, (W - H * aspect) / 2);

export const ASPECT = { wide: 16 / 9, tall: 16 / 10, classic: 4 / 3 } as const;

/** Crop bars that ease between aspects: `[at, aspect]` moves, each `length` frames. */
export function bars(
  start: number,
  steps: readonly (readonly [number, number])[],
  length: number,
): Num {
  return moves(
    frame,
    inset(start),
    steps.map(([at, aspect]) => [at, inset(aspect)] as const),
    length,
  );
}

export function finish(picture: Raster, sides: Num): Raster {
  return n.wgsl_shader({
    ...finishShader.node({ inset: sides, grain: 0.045, bar: BAR }).params,
    source: picture,
  });
}
