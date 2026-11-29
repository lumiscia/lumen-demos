import { wgslShader } from "@lumiscia/lumen-shared";

const COMMON = /* wgsl */ `
fn hash(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
fn lum(c: vec3<f32>) -> f32 { return dot(c, vec3<f32>(0.2126, 0.7152, 0.0722)); }
`;

/**
 * Prints input0 in type. input1 is a frame of monospace text whose red, green and blue channels
 * hold the same glyphs at a light, a regular and a heavy weight; each cell shows the weight that
 * matches the picture's brightness there, in the picture's colour.
 */
export const cellsShader = wgslShader({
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

/**
 * The glitch and screen pass. Every field is 0 when unset, which leaves the picture as it is.
 * It reads an opaque frame.
 */
export const screenShader = wgslShader({
  uniforms: {
    // Leans the picture back as a screen seen off axis would, per axis.
    lean: "vec2<f32>",
    // Bulges the picture like a curved screen, and `zoom` scales it up to hide the corners.
    bulge: "f32",
    zoom: "f32",
    // Size in pixels of the blocks that `mosh` moves, and the share of them it moves.
    block: "vec2<f32>",
    mosh: "f32",
    // Share of `band` pixel tall rows that slide sideways by up to `slide` pixels.
    tear: "f32",
    band: "f32",
    slide: "f32",
    // Red and blue drift apart by this many pixels.
    split: "f32",
    // Darkens every third line by this much.
    scan: "f32",
    invert: "f32",
    // Changing it reshuffles which blocks, rows and columns are hit.
    seed: "f32",
    // Slides the picture down by this share of its height, wrapping round.
    roll: "f32",
    // Repeats the picture this many times across and down, every other copy mirrored.
    tile: "vec2<f32>",
    // Bends rows sideways in a sine: its height in pixels, and how many waves fit the frame.
    wave: "vec2<f32>",
    // Size in pixels of the squares the picture is reduced to.
    crush: "f32",
    // Share of columns that run down the frame from a row of their own.
    melt: "f32",
    // 1 reduces the picture to black and white dots in an ordered dither.
    bits: "f32",
  },
  shader: /* wgsl */ `${COMMON}
fn bayer(p: vec2<f32>) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[(u32(p.y) % 4u) * 4u + (u32(p.x) % 4u)] + 0.5) / 16.0;
}
fn pick(uv: vec2<f32>) -> vec4<f32> {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  return textureSampleLevel(input0, input_sampler, uv, 0.0);
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  let p = vec2<f32>(id.xy) + 0.5;
  let aspect = vec2<f32>(res.x / res.y, 1.0);

  var d = p / res - 0.5;
  d = d / (1.0 + dot(uniforms.lean, d));
  let r = d * aspect;
  d = d * (1.0 + uniforms.bulge * dot(r, r)) / (1.0 + uniforms.zoom);
  var uv = d + 0.5;

  if (uniforms.roll != 0.0) { uv.y = fract(uv.y + uniforms.roll); }
  let tiles = max(uniforms.tile, vec2<f32>(1.0));
  if (tiles.x > 1.0 || tiles.y > 1.0) {
    let cell = floor(uv * tiles);
    var inside = fract(uv * tiles);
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

  let block = max(uniforms.block, vec2<f32>(1.0));
  let bi = floor(uv * res / block);
  // A block that collapses to one colour keeps it: splitting it would tint it.
  var flat = false;
  if (hash(bi + uniforms.seed * 13.0) < uniforms.mosh) {
    let jump = vec2<f32>(
      floor(hash(bi + 3.1 + uniforms.seed) * 7.0) - 3.0,
      floor(hash(bi + 9.7 + uniforms.seed) * 3.0) - 1.0,
    );
    uv += jump * block / res;
    if (hash(bi + 5.3 + uniforms.seed) < 0.45) {
      uv = (floor(uv * res / block) + 0.5) * block / res;
      flat = true;
    }
  }

  let column = floor(uv.x * res.x / 6.0);
  if (hash(vec2<f32>(column, uniforms.seed + 3.0)) < uniforms.melt) {
    uv.y = min(uv.y, hash(vec2<f32>(column, uniforms.seed + 11.0)) * 0.85);
  }

  let drift = vec2<f32>(select(uniforms.split, 0.0, flat) / res.x, 0.0);
  let mid = pick(uv);
  var c = vec3<f32>(pick(uv + drift).r, mid.g, pick(uv - drift).b);
  c *= 1.0 - uniforms.scan * step(2.0, f32(id.y % 3u));
  c = mix(c, vec3<f32>(step(bayer(floor(p / 3.0)), lum(c) * 1.2)), uniforms.bits);
  c = mix(c, vec3<f32>(1.0) - c, uniforms.invert);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(c, 1.0));
}
`,
});
