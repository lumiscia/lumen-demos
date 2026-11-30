import { clamp, frame, nodes as n, wgslShader, when } from "@lumiscia/lumen-shared";

import { H, W } from "../theme.js";
import type { Lens } from "./lens.js";
import type { Layer } from "./type.js";

/** A soft monochrome film grain over the finished frame, fresh every frame. */
const grain = wgslShader({
  uniforms: { amount: "f32" },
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
  let colour = textureLoad(input0, vec2<i32>(id.xy), 0);
  let seed = f32(lumen.frame % 61u);
  let noise = hash(p + seed * vec2<f32>(37.0, 17.0)) + hash(p * 1.37 + seed * vec2<f32>(11.0, 29.0)) - 1.0;
  let printed = clamp(lumen_linear_to_srgb(colour.rgb) + vec3<f32>(noise * uniforms.amount), vec3<f32>(0.0), vec3<f32>(1.0));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(printed), colour.a));
}
`,
});

/**
 * The camera's own blur, then grain. While the zoom moves fast the frame streaks out from its
 * middle and softens, in step with the zoom's speed. Frames where the zoom is slow skip the blur.
 */
export function finish(source: Layer, lens: Lens): Layer {
  const speed = lens.zoomSpeed(frame);
  const amount = clamp(speed.mul(2.4), 0, 0.2);
  const defocus = clamp(speed.mul(80), 0, 8);
  const blurred = n.zoom_blur({
    amount,
    center: [W / 2, H / 2],
    source: n.blur({ radius: defocus, source }),
  });
  const camera = n.switch({
    selected_layer: when(amount.gt(0.006), 1, 0),
    layers: [source, blurred],
  });
  return n.wgsl_shader({ ...grain.node({ amount: 0.032 }).params, source: camera });
}
