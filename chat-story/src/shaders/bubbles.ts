import {
  wgslShader,
  type WgslShader,
  type WgslUniforms,
  type WgslUniformType,
} from "@lumiscia/lumen-shared";
import { CELL, CLIP, PASSES } from "../metrics.js";
import type { Side } from "../thread.js";
import { CLIP_ART_WGSL } from "./clip-art.js";
import { FORMS_WGSL } from "./forms.js";
import { PALETTE_WGSL } from "./palette.js";

export type BubbleKind = "text" | "typing" | "clip";

/** What a bubble is and which side its tail is on. */
export interface BubbleStyle {
  readonly kind: BubbleKind;
  readonly side: Side;
}

const KIND_CONSTANT = { text: "TEXT", typing: "TYPING", clip: "CLIP" } as const;

/**
 * Bubbles drawn as pixel art over `input0`, on a grid of `CELL` squares from their own corner:
 * stepped corners, a stepped tail at the bottom outside corner, a line of ink a cell wide round
 * them and a hard ink shadow two cells down and right. A growing bubble steps out cell by cell
 * from its tail corner. Outgoing bubbles are yellow and incoming ones white; typing bubbles hold
 * three dots that rise in turn, and the clip's bubble frames the clip.
 *
 * Bubble `i` is `rect<i>` (x, top, width and height in the thread, whole cells) grown by `grow<i>`.
 * Each is drawn once for every pass of the story on screen, `period` apart, fully grown in the
 * passes before the loop's own; typing bubbles are drawn in the loop's own pass only.
 */
const MAIN = (styles: readonly BubbleStyle[]): string => /* wgsl */ `
${PALETTE_WGSL}
${FORMS_WGSL}
${CLIP_ART_WGSL}

const CELL: f32 = ${CELL};
const PASSES: i32 = ${PASSES};
const FRAME_CELLS: i32 = ${CLIP.frame};
const LEFT: f32 = -1.0;
const RIGHT: f32 = 1.0;
const TEXT: i32 = 0;
const TYPING: i32 = 1;
const CLIP: i32 = 2;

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

fn near_body(c: vec2<i32>, n: vec2<i32>, side: f32) -> bool {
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

// Paints at pixel p a bubble whose full rect on the frame is rect, grown by grow.
fn paint(colour: vec4<f32>, p: vec2<i32>, rect: vec4<f32>, grow: f32, side: f32, kind: i32) -> vec4<f32> {
  if (grow <= 0.0) { return colour; }
  let n = max(vec2<i32>(ceil(rect.zw / CELL * grow)), vec2<i32>(6, 6));
  let size = vec2<f32>(n) * CELL;
  let x = select(rect.x, rect.x + rect.z - size.x, side > 0.0);
  let q = vec2<f32>(p) + 0.5 - vec2<f32>(x, rect.y + rect.w - size.y);
  let c = vec2<i32>(floor(q / CELL));
  if (any(c < vec2<i32>(-1)) || any(c >= n + vec2<i32>(3, 6))) { return colour; }
  if (body(c, n, side)) {
    if (kind == CLIP) {
      let span = vec2<f32>(n - 2 * FRAME_CELLS) * CELL;
      let a = q - f32(FRAME_CELLS) * CELL;
      if (all(a >= vec2<f32>(0.0)) && all(a < span)) {
        return vec4<f32>(clip_art(a / span * ART, ART.x / span.x), 1.0);
      }
    }
    if (kind == TYPING && grow >= 1.0 && typing_dot(c)) { return vec4<f32>(INK, 1.0); }
    return vec4<f32>(select(WHITE, LIGHT, side > 0.0), 1.0);
  }
  if (near_body(c, n, side) || near_body(c - 2, n, side)) { return vec4<f32>(INK, 1.0); }
  return colour;
}

// Paints a bubble in every pass of the story it shows in.
fn draw(colour: vec4<f32>, p: vec2<i32>, rect: vec4<f32>, grow: f32, side: f32, kind: i32) -> vec4<f32> {
  var result = colour;
  for (var k = select(1 - PASSES, 0, kind == TYPING); k <= 0; k++) {
    let placed = rect + vec4<f32>(0.0, uniforms.offset + f32(k) * uniforms.period, 0.0, 0.0);
    result = paint(result, p, placed, select(1.0, grow, k == 0), side, kind);
  }
  return result;
}

@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<i32>(id.xy);
  var colour = textureLoad(input0, p, 0);
${styles
  .map(
    ({ kind, side }, i) =>
      `  colour = draw(colour, p, uniforms.rect${i}, uniforms.grow${i}, ${side < 0 ? "LEFT" : "RIGHT"}, ${KIND_CONSTANT[kind]});`,
  )
  .join("\n")}
  textureStore(output, p, colour);
}
`;

/** The bubbles shader for bubbles of these styles, in this order. */
export function bubblesShader(styles: readonly BubbleStyle[]): WgslShader<WgslUniforms> {
  const uniforms: Record<string, WgslUniformType> = { offset: "f32", period: "f32" };
  styles.forEach((_, i) => {
    uniforms[`rect${i}`] = "vec4<f32>";
    uniforms[`grow${i}`] = "f32";
  });
  return wgslShader({ name: "bubbles", uniforms, shader: MAIN(styles) });
}
