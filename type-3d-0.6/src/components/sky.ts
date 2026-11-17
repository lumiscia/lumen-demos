import { nodes as n, wgslShader, type Num } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";
import type { Point } from "../lib/space.js";
import type { Hex, Palette } from "../theme.js";
import type { Lens } from "./camera.js";

export type Raster = NodeValue<"raster">;

const LENS = { yaw: "f32", pitch: "f32", roll: "f32", fov: "f32" } as const;

/**
 * The direction a pixel looks along in the scene, for the camera the uniforms describe, so a sky
 * turns with the camera as if it were infinitely far away. `bearing` is that direction as
 * pixels across a backdrop wrapped round the scene, about one to one at the middle of the frame.
 */
const RAY = /* wgsl */ `
fn focal() -> f32 { return 0.5 * lumen.resolution.y / tan(radians(uniforms.fov) * 0.5); }
fn ray(p: vec2<f32>) -> vec3<f32> {
  let f = focal();
  let c = vec3<f32>((p.x - 0.5 * lumen.resolution.x) / f, -(p.y - 0.5 * lumen.resolution.y) / f, -1.0);
  let r = radians(uniforms.roll);
  let a = radians(uniforms.pitch);
  let y = radians(uniforms.yaw);
  let v1 = vec3<f32>(c.x * cos(r) - c.y * sin(r), c.x * sin(r) + c.y * cos(r), c.z);
  let v2 = vec3<f32>(v1.x, v1.y * cos(a) - v1.z * sin(a), v1.y * sin(a) + v1.z * cos(a));
  return normalize(vec3<f32>(v2.x * cos(y) + v2.z * sin(y), v2.y, -v2.x * sin(y) + v2.z * cos(y)));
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

const HEAD = /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
`;

/** Rays of deep ground on ground, turning about the direction of `sun`. */
const raysShader = wgslShader({
  uniforms: {
    ...LENS,
    sun: "vec3<f32>",
    count: "f32",
    spin: "f32",
    ground: "vec3<f32>",
    deep: "vec3<f32>",
  },
  shader: /* wgsl */ `${RAY}${HEAD}
  let d = ray(p);
  let s = normalize(uniforms.sun);
  let u = normalize(cross(s, vec3<f32>(0.0, 1.0, 0.0)));
  let v = cross(u, s);
  let theta = atan2(dot(d, v), dot(d, u));
  let away = acos(clamp(dot(d, s), -1.0, 1.0));
  let tri = abs(fract(theta / 6.2831853 * uniforms.count + uniforms.spin) - 0.5) * 2.0;
  let aa = uniforms.count / 3.1415927 / (focal() * max(sin(away), 0.004));
  let band = smoothstep(0.62 - aa, 0.62 + aa, tri) * smoothstep(0.0, 0.05, away);
  let colour = mix(uniforms.ground, uniforms.deep, band);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});

/** A field of dots on ground that swell and shrink in slow waves. */
const dotsShader = wgslShader({
  uniforms: {
    ...LENS,
    cell: "f32",
    angle: "f32",
    t: "f32",
    ground: "vec3<f32>",
    dot: "vec3<f32>",
  },
  shader: /* wgsl */ `${RAY}${HEAD}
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

/** Contour lines of a slowly flowing height field: fine lines in deep ground, every fifth in `line`. */
const contoursShader = wgslShader({
  uniforms: {
    ...LENS,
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
${HEAD}
  let q = bearing(p);
  let h = height(q) * uniforms.spacing;
  let gx = height(bearing(p + vec2<f32>(1.0, 0.0))) * uniforms.spacing - h;
  let gy = height(bearing(p + vec2<f32>(0.0, 1.0))) * uniforms.spacing - h;
  let slope = max(length(vec2<f32>(gx, gy)), 1e-4);
  let fine = abs(fract(h + 0.5) - 0.5) / slope;
  let bold = abs(fract(h / 5.0 + 0.5) - 0.5) * 5.0 / slope;
  let lineFine = 1.0 - smoothstep(0.6, 1.6, fine);
  let lineBold = 1.0 - smoothstep(0.7, 1.7, bold);
  var colour = mix(uniforms.ground, uniforms.deep, lineFine);
  colour = mix(colour, uniforms.line, lineBold);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour, 1.0));
}
`,
});

/** What a sky is drawn on: the frame, or a canvas `size` pixels for a picture. */
export type Size = readonly [number, number];
const canvas = ([width, height]: Size) => n.background({ paint: "#00000000", width, height });
const FULL: Size = [0, 0];

/** A lens that looks straight ahead and never moves, for a sky drawn as a flat picture. */
export const STILL = { yaw: 0, pitch: 0, roll: 0, fov: 46 } as const;
type View = Pick<Lens, "yaw" | "pitch" | "roll" | "fov">;

const lensUniforms = (view: View) => ({
  yaw: view.yaw,
  pitch: view.pitch,
  roll: view.roll,
  fov: view.fov,
});

export function rays(
  view: View,
  palette: Palette,
  sun: Point,
  spin: Num,
  size: Size = FULL,
): Raster {
  return n.wgsl_shader({
    ...raysShader.node({
      ...lensUniforms(view),
      sun: [sun[0], sun[1], sun[2]],
      count: 30,
      spin,
      ground: palette.ground,
      deep: palette.deep,
    }).params,
    source: canvas(size),
  });
}

export function dots(
  view: View,
  palette: Palette,
  t: Num,
  dot: Hex = palette.second,
  size: Size = FULL,
): Raster {
  return n.wgsl_shader({
    ...dotsShader.node({
      ...lensUniforms(view),
      cell: 34,
      angle: -13,
      t,
      ground: palette.ground,
      dot,
    }).params,
    source: canvas(size),
  });
}

export function contours(
  view: View,
  palette: Palette,
  t: Num,
  line: Hex = palette.ink,
  size: Size = FULL,
): Raster {
  return n.wgsl_shader({
    ...contoursShader.node({
      ...lensUniforms(view),
      t,
      spacing: 9,
      ground: palette.ground,
      deep: palette.deep,
      line,
    }).params,
    source: canvas(size),
  });
}
