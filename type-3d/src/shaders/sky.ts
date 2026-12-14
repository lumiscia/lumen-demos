import { wgslShader } from "@lumiscia/lumen-shared";

/**
 * The direction a pixel looks along in the scene, through the `camera` input's camera, so a sky
 * turns with the camera as if it were infinitely far away. `bearing` is that direction as pixels
 * across a backdrop wrapped round the scene, about one to one at the middle of the frame.
 */
const RAY = /* wgsl */ `
fn focal() -> f32 { return 0.5 * lumen.resolution.y * lumen.projection[1][1]; }
fn ray(p: vec2<f32>) -> vec3<f32> {
  let ndc = vec2<f32>(p.x / lumen.resolution.x * 2.0 - 1.0, 1.0 - p.y / lumen.resolution.y * 2.0);
  let v = vec3<f32>(ndc.x / lumen.projection[0][0], ndc.y / lumen.projection[1][1], -1.0);
  let turn = mat3x3<f32>(lumen.view[0].xyz, lumen.view[1].xyz, lumen.view[2].xyz);
  return normalize(transpose(turn) * v);
}
fn bearing(p: vec2<f32>) -> vec2<f32> {
  let d = ray(p);
  return vec2<f32>(atan2(d.x, -d.z), -asin(clamp(d.y, -1.0, 1.0))) * focal();
}
fn hash2(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
fn noise2(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let a = hash2(i);
  let b = hash2(i + vec2<f32>(1.0, 0.0));
  let c = hash2(i + vec2<f32>(0.0, 1.0));
  let d = hash2(i + vec2<f32>(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
`;

const MAIN = /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
`;

/** Rays of `deep` on `ground`, turning about the direction of `sun`. */
export const raysShader = wgslShader({
  name: "rays",
  uniforms: {
    sun: "vec3<f32>",
    count: "f32",
    spin: "f32",
    ground: "vec3<f32>",
    deep: "vec3<f32>",
  },
  shader: /* wgsl */ `${RAY}${MAIN}
  let d = ray(p);
  let s = normalize(uniforms.sun);
  let u = normalize(cross(s, vec3<f32>(0.0, 1.0, 0.0)));
  let v = cross(u, s);
  let theta = atan2(dot(d, v), dot(d, u));
  let away = acos(clamp(dot(d, s), -1.0, 1.0));
  let tri = abs(fract(theta / 6.2831853 * uniforms.count + uniforms.spin) - 0.5) * 2.0;
  let aa = uniforms.count / 3.1415927 / (focal() * max(sin(away), 0.004));
  let band = smoothstep(0.62 - aa, 0.62 + aa, tri) * smoothstep(0.0, 0.05, away);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(mix(uniforms.ground, uniforms.deep, band), 1.0));
}
`,
});

/** A field of `dot` dots on `ground` that swell and shrink in slow waves. */
export const dotsShader = wgslShader({
  name: "dots",
  uniforms: {
    cell: "f32",
    angle: "f32",
    t: "f32",
    ground: "vec3<f32>",
    dot: "vec3<f32>",
  },
  shader: /* wgsl */ `${RAY}${MAIN}
  let q = bearing(p);
  let a = radians(uniforms.angle);
  let r = vec2<f32>(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
  let cell = uniforms.cell;
  let centre = (floor(r / cell) + 0.5) * cell;
  let wave = noise2(centre * 0.0016 + vec2<f32>(uniforms.t * 0.21, -uniforms.t * 0.13));
  let sweep = smoothstep(-700.0, 900.0, centre.x * 0.82 + centre.y * 0.57 + sin(uniforms.t * 0.9) * 120.0);
  let radius = cell * 0.46 * clamp(wave * 1.5 - 0.2, 0.0, 1.0) * sweep;
  let disc = 1.0 - smoothstep(radius - 0.8, radius + 0.8, length(r - centre));
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(mix(uniforms.ground, uniforms.dot, disc), 1.0));
}
`,
});

/** Contour lines of a slowly flowing height field: fine lines in `deep`, every fifth in `line`. */
export const contoursShader = wgslShader({
  name: "contours",
  uniforms: {
    t: "f32",
    spacing: "f32",
    ground: "vec3<f32>",
    deep: "vec3<f32>",
    line: "vec3<f32>",
  },
  shader: /* wgsl */ `${RAY}
fn height(q: vec2<f32>) -> f32 {
  let s = q * 0.0011;
  let flow = vec2<f32>(uniforms.t * 0.11, uniforms.t * -0.07);
  return noise2(s + flow) + 0.5 * noise2(s * 2.03 - flow * 1.7 + 7.1) + 0.25 * noise2(s * 4.1 + 3.3);
}
${MAIN}
  let h = height(bearing(p)) * uniforms.spacing;
  let gx = height(bearing(p + vec2<f32>(1.0, 0.0))) * uniforms.spacing - h;
  let gy = height(bearing(p + vec2<f32>(0.0, 1.0))) * uniforms.spacing - h;
  let slope = max(length(vec2<f32>(gx, gy)), 1e-4);
  let fine = 1.0 - smoothstep(0.6, 1.6, abs(fract(h + 0.5) - 0.5) / slope);
  let bold = 1.0 - smoothstep(0.7, 1.7, abs(fract(h / 5.0 + 0.5) - 0.5) * 5.0 / slope);
  let colour = mix(mix(uniforms.ground, uniforms.deep, fine), uniforms.line, bold);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});
