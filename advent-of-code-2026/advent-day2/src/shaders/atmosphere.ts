import { wgslShader } from "@lumiscia/lumen-sdk";

/** The distance from the camera, in world units, that the depth input's 1 stands for. */
export const DEPTH_FAR = 160;

/**
 * The 3D scene in its air: `input0` is the scene and `input1` its depth. The sky behind it is a
 * clear blue, paler towards the horizon, with clouds lit from the upper left; they sit by the
 * direction a pixel looks in, so they turn with the camera. Far land fades a little into the
 * horizon, and a vignette darkens the edges for the text over them.
 */
export const atmosphereShader = wgslShader({
  name: "atmosphere",
  uniforms: {
    zenith: "vec3<f32>",
    azure: "vec3<f32>",
    horizon: "vec3<f32>",
    lit: "vec3<f32>",
    shade: "vec3<f32>",
    dusk: "vec3<f32>",
    phase: "f32",
    vignette: "f32",
  },
  shader: /* wgsl */ `
fn ray(p: vec2<f32>) -> vec3<f32> {
  let ndc = vec2<f32>(p.x / lumen.resolution.x * 2.0 - 1.0, 1.0 - p.y / lumen.resolution.y * 2.0);
  let v = vec3<f32>(ndc.x / lumen.projection[0][0], ndc.y / lumen.projection[1][1], -1.0);
  let turn = mat3x3<f32>(lumen.view[0].xyz, lumen.view[1].xyz, lumen.view[2].xyz);
  return normalize(transpose(turn) * v);
}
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
fn fbm(start: vec2<f32>, octaves: i32) -> f32 {
  var p = start;
  var total = 0.0;
  var weight = 0.5;
  for (var i = 0; i < octaves; i++) {
    total += weight * noise(p);
    p = mat2x2<f32>(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    weight *= 0.5;
  }
  return total;
}
// How thick the cloud is at \`q\`, a bearing and a height in radians. Each bank has a flat base.
fn cloud(q: vec2<f32>, octaves: i32) -> f32 {
  let stir = 0.12 * vec2<f32>(cos(uniforms.phase), sin(uniforms.phase));
  let bank = noise(vec2<f32>(q.x * 3.1 + 11.0, 4.0));
  let base = 0.02 + 0.03 * noise(vec2<f32>(q.x * 1.7 + 2.0, 9.0));
  let tall = 0.02 + 0.13 * smoothstep(0.3, 0.75, bank);
  let rise = (q.y - base) / tall;
  let puff = fbm(q * vec2<f32>(15.0, 24.0) + stir, octaves);
  let shape = 1.0 - abs(rise * 1.5 - 0.35);
  return (puff - 0.47) * 2.4 + shape * 0.62 - 0.36 - 2.0 * max(0.0, -rise * 1.2);
}
fn sky(d: vec3<f32>) -> vec3<f32> {
  let height = asin(clamp(d.y, -1.0, 1.0));
  let up = clamp(height / 0.34, 0.0, 1.0);
  var colour = mix(uniforms.horizon, uniforms.azure, smoothstep(0.0, 0.42, up));
  colour = mix(colour, uniforms.zenith, smoothstep(0.3, 1.0, up));
  let q = vec2<f32>(atan2(d.x, -d.z), height);
  let wisp = fbm(vec2<f32>(q.x * 5.0 + q.y * 9.0, q.y * 42.0) + 20.0, 4);
  colour = mix(colour, uniforms.lit, 0.22 * smoothstep(0.5, 0.8, wisp) * smoothstep(0.08, 0.2, height));
  let thick = cloud(q, 6);
  let cover = smoothstep(0.0, 0.16, thick);
  // Thinner towards the sun means lit; thicker means in the cloud's own shade.
  let toward = cloud(q + vec2<f32>(-0.008, 0.014), 4);
  let light = clamp(0.7 + (thick - toward) * 1.7, 0.0, 1.0);
  let body = mix(uniforms.shade, uniforms.lit, light);
  return mix(colour, body, cover * 0.96 * smoothstep(0.0, 0.05, height + 0.02));
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let uv = p / vec2<f32>(size);
  let scene = textureSampleLevel(input0, input_sampler, uv, 0.0);
  let away = textureSampleLevel(input1, input_sampler, uv, 0.0).r * ${DEPTH_FAR}.0;
  let far = 1.0 - exp(-max(0.0, away - 24.0) * 0.005);
  let land = mix(scene.rgb, uniforms.horizon * scene.a, far);
  var colour = land;
  if (scene.a < 1.0) {
    colour += sky(ray(p)) * (1.0 - scene.a);
  }
  let edge = length((uv - vec2<f32>(0.5, 0.52)) * vec2<f32>(1.6, 1.85));
  colour *= mix(vec3<f32>(1.0), uniforms.dusk, uniforms.vignette * smoothstep(0.42, 1.1, edge));
  // A grain finer than one step of the output keeps the sky from banding.
  colour += (hash(p) - 0.5) / 400.0 * sqrt(max(colour, vec3<f32>(0.0)));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});
