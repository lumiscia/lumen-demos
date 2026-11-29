import { nodes as n, wgslShader } from "@lumiscia/lumen-shared";
import type { Hex } from "../theme.js";
import type { Raster } from "./sky.js";

/** The light a ridge catches. */
const SHINE: Hex = "#FFF6E6";

/**
 * A cut-out sheet of paint: a vesica, a disc or a ring, with a hand-cut edge, creased as if it
 * had been folded and flattened. Each facet between the folds is a touch lighter or darker than
 * the paint, the one at the middle exactly the paint, with a thin light line along each ridge and
 * a dark one in each valley, both fading in and out along their length. `relief` 0 leaves only the flat silhouette.
 */
const paperShader = wgslShader({
  uniforms: {
    kind: "f32",
    seed: "f32",
    ragged: "f32",
    relief: "f32",
    hole: "vec2<f32>",
    paint: "vec3<f32>",
    shine: "vec3<f32>",
  },
  shader: /* wgsl */ `
fn h1(n: f32) -> f32 { return fract(sin(n * 91.345 + 47.853) * 43758.5453); }
fn h2(p: vec2<f32>) -> f32 {
  let q = fract(p * vec2<f32>(0.1031, 0.1030));
  let r = q + dot(q, q.yx + 33.33);
  return fract((r.x + r.y) * r.x);
}
fn wander(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let a = mix(h2(i), h2(i + vec2<f32>(1.0, 0.0)), f.x);
  let b = mix(h2(i + vec2<f32>(0.0, 1.0)), h2(i + vec2<f32>(1.0, 1.0)), f.x);
  return mix(a, b, f.y) - 0.5;
}
fn box(p: vec2<f32>, b: vec2<f32>) -> f32 {
  let d = abs(p) - b;
  return length(max(d, vec2<f32>(0.0))) + min(max(d.x, d.y), 0.0);
}
fn outline(p: vec2<f32>, half: vec2<f32>, margin: f32) -> f32 {
  if (uniforms.kind < 0.5) {
    let unit = half.y - margin;
    let q = abs(p / unit);
    let r = 1.5672;
    let d = 1.2072;
    let b = sqrt(r * r - d * d);
    if ((q.y - b) * d > q.x * b) { return length(q - vec2<f32>(0.0, b)) * unit; }
    return (length(q - vec2<f32>(-d, 0.0)) - r) * unit;
  }
  if (uniforms.kind < 1.5) { return length(p) - (half.x - margin); }
  return max(box(p, half - margin), -box(p, uniforms.hole));
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let half = 0.5 * vec2<f32>(size);
  let p = vec2<f32>(id.xy) + 0.5 - half;
  let margin = uniforms.ragged * 1.5 + 2.0;
  let s = uniforms.seed * 13.7;
  let cut = wander(p / 34.0 + s) * 2.0 * uniforms.ragged + wander(p / 8.0 - s) * 0.4 * uniforms.ragged;
  let a = 1.0 - smoothstep(-0.5, 0.5, outline(p, half, margin) + cut);
  var shade = 0.0;
  var ridge = 0.0;
  var valley = 0.0;
  for (var i = 0; i < 4; i++) {
    let k = s + f32(i) * 3.1;
    let turn = (f32(i) * 0.27 + h1(k) * 0.3) * 3.1415927;
    let n = vec2<f32>(cos(turn), sin(turn));
    let c = (vec2<f32>(h1(k + 1.0), h1(k + 2.0)) - 0.5) * half * 0.8;
    let d = dot(p - c, n);
    let w = mix(0.02, 0.045, h1(k + 1.7));
    if (i == 0) {
      shade += w * (smoothstep(-9.0, 9.0, d) - step(0.0, -dot(c, n)));
    } else {
      shade += w * (step(0.0, d) - step(0.0, -dot(c, n)));
      let along = dot(p - c, vec2<f32>(-n.y, n.x));
      let line = (1.0 - smoothstep(0.35, 1.35, abs(d))) * smoothstep(-0.15, 0.2, wander(vec2<f32>(along / 90.0, k * 3.0)));
      if (i == 2) { valley = max(valley, line); } else { ridge = max(ridge, line); }
    }
  }
  let k = shade * uniforms.relief;
  var colour = select(mix(uniforms.paint, uniforms.shine, k * 1.2), uniforms.paint * (1.0 + 1.5 * k), k < 0.0);
  colour = mix(colour, uniforms.shine, ridge * 0.35 * uniforms.relief);
  colour = colour * (1.0 - valley * 0.25 * uniforms.relief);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(colour * a, a));
}
`,
});

export type Cut = "petal" | "disc" | "ring";
const KIND: Record<Cut, number> = { petal: 0, disc: 1, ring: 2 };

export interface Sheet {
  readonly cut: Cut;
  readonly paint: Hex;
  /** Which edge and which folds it has. */
  readonly seed: number;
  /** The canvas in pixels. */
  readonly size: readonly [number, number];
  /** For a ring, half the opening in pixels. */
  readonly hole?: readonly [number, number];
  /** How far the edge wanders from the true shape, in pixels. */
  readonly ragged: number;
  /** Folds shown, or only the silhouette, as a matte needs. */
  readonly creased: boolean;
}

/** Room the edge needs at each side of the canvas, in pixels. */
export const margin = (ragged: number): number => ragged * 1.5 + 2;

const made = new Map<string, Raster>();

export function sheet(s: Sheet): Raster {
  const id = JSON.stringify(s);
  const found = made.get(id);
  if (found) return found;
  const [width, height] = s.size;
  const raster = n.wgsl_shader({
    ...paperShader.node({
      kind: KIND[s.cut],
      seed: s.seed,
      ragged: s.ragged,
      relief: s.creased ? 1 : 0,
      hole: [s.hole?.[0] ?? 0, s.hole?.[1] ?? 0],
      paint: s.paint,
      shine: SHINE,
    }).params,
    source: n.background({ paint: "#00000000", width, height }),
  });
  made.set(id, raster);
  return raster;
}
