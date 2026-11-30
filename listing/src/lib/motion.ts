import {
  ease,
  glyph,
  glyphCount,
  min,
  nodes as n,
  tween,
  vec2,
  type EasingArg,
  type Expr,
  type NodeProps,
} from "@lumiscia/lumen-sdk";

import type { Raster } from "./draw.js";

/** 0 before `start`, easing to 1 over `frames`. */
export const enter = (
  start: number,
  frames = 18,
  easing: EasingArg = ease.outCubic,
): Expr<number> => tween(0, 1, start, frames, easing);

export interface Rise {
  /** Pixels each glyph rises into place from. */
  readonly by?: number;
  /** Frames between one glyph starting and the next. */
  readonly stagger?: number;
}

/** Long text staggers faster, so its last glyph starts within this many frames. */
const SPREAD = 16;

/** A text node's glyph params that lift its glyphs into place one after another from `start`. */
export function rise(
  start: number,
  { by = 22, stagger = 0.9 }: Rise = {},
): Pick<NodeProps<"text">, "glyph_offset" | "glyph_opacity"> {
  const at = min(glyph.mul(stagger), glyph.div(glyphCount).mul(SPREAD)).add(start);
  return {
    glyph_offset: vec2(0, tween(by, 0, at, 26, ease.outQuart)),
    glyph_opacity: tween(0, 1, at, 14, ease.outCubic),
  };
}

/** `layer` easing out from `start`: it fades and sinks a few pixels. */
export function leave(layer: Raster, start: number, frames = 14): Raster {
  const out = enter(start, frames, ease.inOutCubic);
  return n.opacity({
    opacity: out.mul(-1).add(1),
    source: n.transform({ translate_y: out.mul(10), source: layer }),
  });
}
