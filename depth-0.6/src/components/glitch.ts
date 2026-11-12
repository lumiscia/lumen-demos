import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";

/**
 * The glitch pass. Every uniform is 0 when unset, which leaves the picture as it is. `tile`
 * mirrors the picture into a kaleidoscope, `crush` reduces it to squares, `mosh` shoves blocks,
 * `tear` slides rows, `split` pulls red from blue, and `seed` reshuffles which are hit.
 */
const screen = wgslShader({
  uniforms: {
    tile: "vec2<f32>",
    twist: "f32",
    wave: "vec2<f32>",
    tear: "f32",
    band: "f32",
    slide: "f32",
    crush: "f32",
    block: "f32",
    mosh: "f32",
    split: "f32",
    invert: "f32",
    scan: "f32",
    seed: "f32",
  },
  shader: /* wgsl */ `
fn hash(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
fn pick(uv: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(input0, input_sampler, clamp(uv, vec2<f32>(0.0), vec2<f32>(1.0)), 0.0);
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  var uv = (vec2<f32>(id.xy) + 0.5) / res;

  if (uniforms.twist != 0.0) {
    let aspect = vec2<f32>(res.x / res.y, 1.0);
    let d = (uv - 0.5) * aspect;
    let a = uniforms.twist * (1.0 - length(d));
    let r = vec2<f32>(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a));
    uv = r / aspect + 0.5;
  }
  let tiles = max(uniforms.tile, vec2<f32>(1.0));
  if (tiles.x > 1.0 || tiles.y > 1.0) {
    let shifted = (uv - 0.5) * tiles + 0.5 * tiles;
    let cell = floor(shifted);
    var inside = fract(shifted);
    if (cell.x - 2.0 * floor(cell.x / 2.0) >= 1.0) { inside.x = 1.0 - inside.x; }
    if (cell.y - 2.0 * floor(cell.y / 2.0) >= 1.0) { inside.y = 1.0 - inside.y; }
    uv = inside;
  }
  uv.x += sin(uv.y * uniforms.wave.y * 6.2831853 + uniforms.seed) * uniforms.wave.x / res.x;

  let row = floor(uv.y * res.y / max(uniforms.band, 1.0));
  if (hash(vec2<f32>(row, uniforms.seed)) < uniforms.tear) {
    uv.x += (hash(vec2<f32>(row, uniforms.seed + 7.0)) - 0.5) * 2.0 * uniforms.slide / res.x;
  }
  if (uniforms.crush > 1.0) { uv = (floor(uv * res / uniforms.crush) + 0.5) * uniforms.crush / res; }

  let block = max(uniforms.block, 1.0);
  let bi = floor(uv * res / block);
  if (hash(bi + uniforms.seed * 13.0) < uniforms.mosh) {
    let jump = vec2<f32>(floor(hash(bi + 3.1 + uniforms.seed) * 9.0) - 4.0, floor(hash(bi + 9.7 + uniforms.seed) * 3.0) - 1.0);
    uv += jump * block / res;
  }

  let drift = vec2<f32>(uniforms.split / res.x, 0.0);
  let mid = pick(uv);
  var c = vec3<f32>(pick(uv + drift).r, mid.g, pick(uv - drift).b);
  c *= 1.0 - uniforms.scan * step(2.0, f32(id.y % 3u));
  c = mix(c, vec3<f32>(1.0) - c, uniforms.invert);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(c, 1.0));
}
`,
});

export type GlitchOptions = Parameters<typeof screen.node>[0];

/** Runs `source` through the glitch pass. It reads, and writes, an opaque frame. */
export const glitch = (source: NodeValue<"raster">, options: GlitchOptions) =>
  n.wgsl_shader({ ...screen.node(options).params, source });
