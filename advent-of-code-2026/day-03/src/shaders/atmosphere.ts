import { wgslShader } from "@lumiscia/lumen-shared";

/**
 * The 3D scene, `input0`, in its air. Behind it is a winter sky, deep blue overhead and pale at the
 * horizon, with a few clouds and two ranges of snowy hills. Snow falls over it all in layers, and a
 * blue vignette darkens the top and foot of the frame for the text.
 */
export const atmosphereShader = wgslShader({
  name: "atmosphere",
  uniforms: {
    zenith: "vec3<f32>",
    azure: "vec3<f32>",
    horizon: "vec3<f32>",
    lit: "vec3<f32>",
    shade: "vec3<f32>",
    hill: "vec3<f32>",
    snow: "vec3<f32>",
    wood: "vec3<f32>",
    dusk: "vec3<f32>",
    crest: "f32",
    seconds: "f32",
    veil: "f32",
  },
  shader: /* wgsl */ `
fn hash(p: vec2<f32>) -> f32 {
  var q = fract(vec3<f32>(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
fn noise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let a = mix(hash(i), hash(i + vec2<f32>(1.0, 0.0)), u.x);
  let b = mix(hash(i + vec2<f32>(0.0, 1.0)), hash(i + vec2<f32>(1.0, 1.0)), u.x);
  return mix(a, b, u.y);
}
fn fbm(start: vec2<f32>) -> f32 {
  var p = start;
  var total = 0.0;
  var weight = 0.5;
  for (var i = 0; i < 5; i++) {
    total += weight * noise(p);
    p = mat2x2<f32>(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    weight *= 0.5;
  }
  return total;
}
// How thick a cloud centred on \`c\` is at \`q\`, both in frame widths; its base is flat.
fn cloud(q: vec2<f32>, c: vec2<f32>, size: vec2<f32>) -> f32 {
  let d = (q - c) / size;
  let body = 1.0 - length(vec2<f32>(d.x, d.y * select(1.0, 2.6, d.y > 0.0)));
  return body * 1.1 + (fbm(q * vec2<f32>(9.0, 12.0) + c * 7.0) - 0.5) * 1.7;
}
fn clouds(q: vec2<f32>) -> f32 {
  let t = uniforms.seconds * 0.006;
  let a = cloud(q, vec2<f32>(0.1 + t, 0.4), vec2<f32>(0.3, 0.085));
  let b = cloud(q, vec2<f32>(0.93 + t * 0.8, 0.44), vec2<f32>(0.3, 0.075));
  let c = cloud(q, vec2<f32>(0.84 + t * 0.6, 0.225), vec2<f32>(0.24, 0.05));
  return max(a, max(b, c));
}
fn sky(uv: vec2<f32>, q: vec2<f32>) -> vec3<f32> {
  let down = clamp(uv.y / uniforms.crest, 0.0, 1.0);
  var colour = mix(uniforms.zenith, uniforms.azure, smoothstep(0.0, 0.62, down));
  colour = mix(colour, uniforms.horizon, smoothstep(0.5, 1.0, down));
  let thick = clouds(q);
  if (thick > 0.0) {
    let light = clamp(0.62 + (thick - clouds(q + vec2<f32>(-0.012, -0.022))) * 1.1, 0.0, 1.0);
    colour = mix(colour, mix(uniforms.shade, uniforms.lit, light), smoothstep(0.0, 0.28, thick) * 0.94);
  }
  // Two ranges of hills, with firs along the nearer one's ridge.
  let far = uniforms.crest - 0.045 - 0.02 * sin(q.x * 5.0 + 0.6) - 0.012 * noise(vec2<f32>(q.x * 9.0, 2.0));
  colour = mix(colour, mix(uniforms.hill, uniforms.snow, 0.35), smoothstep(0.0, 0.0012, uv.y - far));
  let near = uniforms.crest - 0.016 - 0.016 * sin(q.x * 4.0 + 3.1);
  let pitch = 0.023;
  let cell = floor(q.x / pitch);
  let across = abs(fract(q.x / pitch) - 0.5) * 2.0;
  let tall = (0.008 + 0.014 * hash(vec2<f32>(cell, 5.0))) * step(0.22, hash(vec2<f32>(cell, 8.0)));
  let fir = near - tall * (1.0 - across) + 0.0012;
  colour = mix(colour, uniforms.wood, smoothstep(0.0, 0.0008, uv.y - fir));
  colour = mix(colour, uniforms.snow, smoothstep(0.0, 0.0012, uv.y - near));
  return colour;
}
// One layer of flakes: \`cells\` to the frame's width, falling \`speed\` frame widths a second.
fn flakes(q: vec2<f32>, cells: f32, speed: f32, size: f32, seed: f32) -> f32 {
  let t = uniforms.seconds;
  var p = q + vec2<f32>(0.02 * sin(t * 0.7 + seed + q.y * 3.0), -t * speed);
  p *= cells;
  let id = floor(p) + seed * 37.0;
  if (hash(id + 5.0) < 0.45) { return 0.0; }
  let at = vec2<f32>(0.25 + 0.5 * hash(id), 0.25 + 0.5 * hash(id + 11.0));
  let r = size * (0.5 + 0.5 * hash(id + 23.0));
  return (1.0 - smoothstep(r * 0.55, r, length(fract(p) - at)));
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let uv = p / vec2<f32>(size);
  let q = vec2<f32>(uv.x, p.y / f32(size.x));
  let scene = textureSampleLevel(input0, input_sampler, uv, 0.0);
  var colour = scene.rgb;
  if (scene.a < 1.0) {
    colour += sky(uv, q) * (1.0 - scene.a);
  }
  colour = mix(colour, uniforms.lit, 0.65 * flakes(q, 30.0, 0.07, 0.11, 1.0));
  colour = mix(colour, uniforms.lit, 0.8 * flakes(q, 17.0, 0.11, 0.1, 2.0));
  colour = mix(colour, uniforms.lit, 0.9 * flakes(q, 9.0, 0.17, 0.085, 3.0));
  let top = 1.0 - smoothstep(0.0, 0.3, uv.y);
  // While the title is up the dusk reaches further down, behind all of it.
  let veil = uniforms.veil * (1.0 - smoothstep(0.24, 0.36, uv.y));
  let foot = smoothstep(0.69, 0.84, uv.y);
  let edge = smoothstep(0.5, 1.25, length((uv - vec2<f32>(0.5, 0.5)) * vec2<f32>(1.3, 1.6)));
  colour *= mix(vec3<f32>(1.0), uniforms.dusk * 1.15, 1.0 - (1.0 - top * 0.4) * (1.0 - veil * 0.85) * (1.0 - foot * 0.88) * (1.0 - edge * 0.55));
  colour += (hash(p) - 0.5) / 400.0 * sqrt(max(colour, vec3<f32>(0.0)));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});
