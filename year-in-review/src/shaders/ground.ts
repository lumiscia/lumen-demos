import { wgslShader } from "@lumiscia/lumen-shared";
import type { WgslShader } from "@lumiscia/lumen-shared";

import { wgslColour } from "../lib/colour.js";
import type { Point } from "../lib/geometry.js";
import type { Hex, Palette } from "../theme.js";

/** A centre the field's rings gather round, in ground pixels, and how big it is. */
export interface Blob {
  readonly at: Point;
  readonly radius: number;
}

export interface GroundSetup {
  readonly palettes: readonly Palette[];
  readonly blobs: readonly Blob[];
  /** The colour the last palette's ground can be pulled toward. */
  readonly tint: Hex;
}

/** Ground pixels per unit of the field's warp. */
const SCALE = 560;

const UNIFORMS = {
  cam: "vec2<f32>",
  turn: "f32",
  zoom: "f32",
  base: "f32",
  progress: "f32",
  tint: "f32",
} as const;

export type GroundUniforms = typeof UNIFORMS;

const f = (value: number): string => value.toFixed(4);

/** One blob's pull on the field, drifting slowly round its centre. */
function pull(blob: Blob, i: number): string {
  const [x, y] = [blob.at[0] / SCALE, blob.at[1] / SCALE];
  const r = blob.radius / SCALE;
  const phase = i * 2.39;
  const wander = `0.16 * vec2<f32>(sin(t * ${f(0.7 + (i % 3) * 0.13)} + ${f(phase)}), cos(t * ${f(0.6 + (i % 4) * 0.11)} + ${f(phase * 1.3)}))`;
  return `  { let d = q - vec2<f32>(${f(x)}, ${f(y)}) - ${wander}; pot += ${f(r * r)} / (dot(d, d) + 0.0001); }`;
}

/**
 * The ground: a field that flows round a few drifting blobs. Inside a blob it lies in bold rings
 * of solid colour; outside, it is the palette's ground with contour lines in its deep colour.
 * `base` is the palette shown and `progress` how far the next one has spread, ring by ring from
 * each blob's middle outward. `tint` pulls the last palette's ground toward the setup's tint.
 * `cam`, `turn` and `zoom` are the camera over the ground.
 */
export function groundShader({ palettes, blobs, tint }: GroundSetup): WgslShader<GroundUniforms> {
  const swatches = palettes
    .flatMap((p) => [p.ground, p.deep, p.ink, p.accent, p.second])
    .map(wgslColour)
    .join(",\n    ");
  return wgslShader({
    name: "ground",
    uniforms: UNIFORMS,
    shader: /* wgsl */ `
const RING: f32 = 0.2;
const LINE: f32 = 0.26;
const HALF_LINE: f32 = 2.6;
const LAST: i32 = ${palettes.length - 1};
fn swatch(k: i32, slot: i32) -> vec3<f32> {
  var table = array<vec3<f32>, ${palettes.length * 5}>(
    ${swatches}
  );
  return table[clamp(k, 0, LAST) * 5 + slot];
}
fn potential(w: vec2<f32>) -> f32 {
  let t = lumen.time * 0.55;
  var q = w / ${f(SCALE)};
  q += 0.2 * vec2<f32>(sin(q.y * 1.7 + t * 0.8), sin(q.x * 1.4 - t * 0.7));
  q += 0.07 * vec2<f32>(sin(q.y * 4.1 - t * 1.2 + 1.3), sin(q.x * 3.6 + t + 2.1));
  var pot = 0.0;
${blobs.map(pull).join("\n")}
  return inverseSqrt(max(pot, 1e-6));
}
// The band a field value falls in: its id, and the field values at its two edges.
fn band(b: f32) -> vec3<f32> {
  if (b < 1.0) {
    let i = floor(b / RING);
    return vec3<f32>(i, i * RING, min((i + 1.0) * RING, 1.0));
  }
  let m = floor((b - 1.0) / LINE);
  return vec3<f32>(100.0 + m, 1.0 + m * LINE, 1.0 + (m + 1.0) * LINE);
}
fn palette(id: f32) -> i32 {
  var order = 0.5 + (id - 100.0) * 0.07;
  if (id < 100.0) { order = 0.06 + id * 0.08; }
  order = min(order + fract(sin(id * 78.233 + 1.7) * 43758.5453) * 0.05, 0.95);
  return i32(uniforms.base) + i32(step(order, uniforms.progress));
}
fn fill(id: f32) -> vec3<f32> {
  let k = palette(id);
  var slot = 0;
  if (id < 100.0) {
    var rings = array<i32, 5>(4, 1, 0, 4, 1);
    slot = rings[i32(id) % 5];
  }
  var c = swatch(k, slot);
  if (k == LAST && slot <= 1) { c = mix(c, ${wgslColour(tint)}, uniforms.tint); }
  return c;
}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  let p = vec2<f32>(id.xy) + 0.5;
  let c = cos(uniforms.turn);
  let s = sin(uniforms.turn);
  let back = mat2x2<f32>(c, -s, s, c);
  let w = uniforms.cam + back * (p - res * 0.5) / uniforms.zoom;
  let b = potential(w);
  let bx = potential(w + back * vec2<f32>(1.0, 0.0) / uniforms.zoom);
  let by = potential(w + back * vec2<f32>(0.0, 1.0) / uniforms.zoom);
  let g = max(length(vec2<f32>(bx - b, by - b)), 1e-6);
  let here = band(b);
  let below = (b - here.y) / g;
  let above = (here.z - b) / g;
  var other = band(here.z + 1e-4).x;
  var d = above;
  if (below < above) {
    other = select(band(here.y - 1e-4).x, here.x, here.y <= 0.0);
    d = below;
  }
  var colour = mix(fill(other), fill(here.x), clamp(0.5 + d, 0.0, 1.0));
  if (b >= 1.0) {
    let line = 1.0 - smoothstep(HALF_LINE - 0.7, HALF_LINE + 0.7, min(below, above));
    colour = mix(colour, swatch(palette(here.x), 1), line);
  }
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(colour), 1.0));
}
`,
  });
}
