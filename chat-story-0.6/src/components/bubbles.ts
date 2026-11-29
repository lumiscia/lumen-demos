import {
  nodes as n,
  wgslShader,
  type NodeValue,
  type Num,
  type WgslUniformType,
} from "@lumiscia/lumen-shared";
import { linearWgsl } from "../lib/colour.js";
import { CELL } from "../metrics.js";
import { INK, LIGHT, WHITE } from "../theme.js";

export type Raster = NodeValue<"raster">;

export const KIND = { text: 0, typing: 1, clip: 2 } as const;
export type Kind = (typeof KIND)[keyof typeof KIND];

/** A bubble at its full size on the frame, and how far it has popped out of its tail corner. */
export interface Bubble {
  readonly x: Num;
  readonly y: Num;
  readonly width: Num;
  readonly height: Num;
  readonly grow: Num;
  /** Which side its tail is on: -1 left, 1 right. */
  readonly side: -1 | 1;
  /** White, or the outgoing yellow. */
  readonly lit: boolean;
  readonly kind: Kind;
}

/**
 * Bubbles drawn as pixel art on a grid of `CELL` squares from their own corner: stepped corners,
 * a stepped tail at the bottom outside corner, a line of ink a cell wide round them and a hard ink
 * shadow two cells down and right. A growing bubble steps out cell by cell from its tail corner.
 * Typing bubbles hold three dots that rise in turn.
 */
const shaderFor = (count: number) => {
  const names = Array.from({ length: count }, (_, i) => i);
  const uniforms = Object.fromEntries(
    names.flatMap((i): [string, WgslUniformType][] => [
      [`r${i}`, "vec4<f32>"],
      [`s${i}`, "vec4<f32>"],
    ]),
  );
  return wgslShader({
    uniforms,
    shader: /* wgsl */ `
const INK: vec3<f32> = ${linearWgsl(INK)};
const WHITE: vec3<f32> = ${linearWgsl(WHITE)};
const LIGHT: vec3<f32> = ${linearWgsl(LIGHT)};
const CELL: f32 = ${CELL}.0;

fn corner(row: i32) -> i32 {
  if (row == 0) { return 3; }
  if (row < 3) { return 1; }
  return 0;
}

// Whether cell c lies in a bubble n cells big. Its corner over the tail is square, and the tail
// hangs below it flush with that side, five cells wide, then three, then one.
fn body(c: vec2<i32>, n: vec2<i32>, side: f32) -> bool {
  let inward = select(n.x - 1 - c.x, c.x, side < 0.0);
  if (c.y >= n.y) {
    let k = c.y - n.y;
    return k < 3 && inward >= 0 && inward < 5 - 2 * k;
  }
  if (c.y < 0) { return false; }
  let below = n.y - 1 - c.y;
  let inset = corner(min(c.y, below));
  let outer = select(inset, 0, below < c.y);
  let left = select(inset, outer, side < 0.0);
  let right = select(outer, inset, side < 0.0);
  return c.x >= left && c.x < n.x - right;
}

fn dilated(c: vec2<i32>, n: vec2<i32>, side: f32) -> bool {
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      if (body(c + vec2<i32>(x, y), n, side)) { return true; }
    }
  }
  return false;
}

fn typing_dot(c: vec2<i32>) -> bool {
  let rise = i32((lumen.frame / 5u) % 6u) / 2;
  for (var k = 0; k < 3; k++) {
    let at = vec2<i32>(7 + 7 * k, 8 - select(0, 1, rise == k));
    if (all(c >= at) && all(c < at + 3)) { return true; }
  }
  return false;
}

// Paints bubble r, in state s, over colour at pixel p.
fn bubble(colour: vec4<f32>, p: vec2<i32>, r: vec4<f32>, s: vec4<f32>) -> vec4<f32> {
  if (s.x <= 0.0) { return colour; }
  let full = vec2<f32>(r.z, r.w) / CELL;
  let n = max(vec2<i32>(ceil(full * s.x)), vec2<i32>(6, 6));
  let x = select(r.x, r.x + r.z - f32(n.x) * CELL, s.y > 0.0);
  let q = vec2<f32>(p) + 0.5 - vec2<f32>(x, r.y + r.w - f32(n.y) * CELL);
  if (q.x < -4.0 * CELL || q.y < -2.0 * CELL || q.x > f32(n.x + 6) * CELL || q.y > f32(n.y + 7) * CELL) { return colour; }
  let c = vec2<i32>(floor(q / CELL));
  if (body(c, n, s.y)) {
    if (s.w == 1.0 && s.x >= 1.0 && typing_dot(c)) { return vec4<f32>(INK, 1.0); }
    return vec4<f32>(select(WHITE, LIGHT, s.z > 0.5), 1.0);
  }
  if (dilated(c, n, s.y) || dilated(c - 2, n, s.y)) { return vec4<f32>(INK, 1.0); }
  return colour;
}

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<i32>(id.xy);
  var colour = textureLoad(input0, p, 0);
${names.map((i) => `  colour = bubble(colour, p, uniforms.r${i}, uniforms.s${i});`).join("\n")}
  textureStore(output, p, colour);
}
`,
  });
};

/** The bubbles drawn over `under`. */
export function bubbles(under: Raster, list: readonly Bubble[]): Raster {
  const shader = shaderFor(list.length);
  const values = Object.fromEntries(
    list.flatMap((b, i) => [
      [`r${i}`, [b.x, b.y, b.width, b.height] as const],
      [`s${i}`, [b.grow, b.side, b.lit ? 1 : 0, b.kind] as const],
    ]),
  );
  return n.wgsl_shader({ ...shader.node(values).params, source: under });
}
