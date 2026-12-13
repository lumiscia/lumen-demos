import { wgslShader } from "@lumiscia/lumen-shared";

import { COMMON } from "./common.js";

/**
 * Prints input0 in type. input1 is a frame of monospace text whose red, green and blue channels
 * hold the same glyphs at a light, a regular and a heavy weight; each cell shows the weight that
 * matches the picture's brightness there, in the picture's colour.
 */
export const cellsShader = wgslShader({
  name: "cells",
  uniforms: {
    cell: "vec2<f32>",
    // Multiplies the picture's brightness before it picks a weight.
    gain: "f32",
    // Cells before this index, in reading order, are printed; negative prints them all.
    reveal: "f32",
    // Share of cells left blank, reshuffled whenever `seed` changes.
    drop: "f32",
    seed: "f32",
    // 0 prints glyphs, 1 prints square dots sized by brightness.
    dots: "f32",
    // 0 keeps the picture's colour, 1 prints in white.
    mono: "f32",
    // How far the page of text has moved up and to the left under the picture, in pixels.
    scroll: "vec2<f32>",
  },
  shader: /* wgsl */ `${COMMON}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let q = vec2<i32>(id.xy);
  let p = vec2<f32>(id.xy) + 0.5;
  let cell = max(uniforms.cell, vec2<f32>(1.0));
  let page = p + uniforms.scroll;
  let ci = floor(page / cell);
  let centre = (ci + 0.5) * cell - uniforms.scroll;

  var s = vec4<f32>(0.0);
  for (var i = 0; i < 4; i++) {
    let o = vec2<f32>(f32(i % 2) - 0.5, f32(i / 2) - 0.5) * 0.5 * cell;
    s += textureSampleLevel(input0, input_sampler, (centre + o) / lumen.resolution, 0.0);
  }
  s = s / 4.0;
  var t = clamp(lum(s.rgb) * uniforms.gain, 0.0, 1.0);

  let index = ci.y * ceil(lumen.resolution.x / cell.x) + ci.x;
  let cursor = uniforms.reveal > 0.0 && index == floor(uniforms.reveal);
  if (uniforms.reveal >= 0.0 && index > uniforms.reveal) { t = 0.0; }
  if (hash(ci + uniforms.seed * 17.0) < uniforms.drop) { t = 0.0; }

  let wrapped = page - floor(page / lumen.resolution) * lumen.resolution;
  let weights = textureLoad(input1, vec2<i32>(wrapped), 0).rgb;
  var a = 0.0;
  if (t > 0.55) { a = weights.b; } else if (t > 0.24) { a = weights.g; } else if (t > 0.045) { a = weights.r; }

  let local = abs(p - centre) / (0.5 * cell);
  let square = abs(p - centre) / (0.5 * min(cell.x, cell.y));
  let dot_a = step(max(square.x, square.y), mix(0.3, 0.84, t)) * step(0.045, t);
  a = mix(a, dot_a, uniforms.dots);

  let peak = max(max(s.r, s.g), max(s.b, 0.001));
  var colour = s.rgb / peak * mix(0.5, 1.0, smoothstep(0.0, 0.5, t));
  colour = mix(colour, vec3<f32>(1.0), uniforms.mono);
  if (cursor) { a = step(max(local.x, local.y), 0.86); colour = vec3<f32>(1.0); }
  textureStore(output, q, vec4<f32>(colour * a, a));
}
`,
});
