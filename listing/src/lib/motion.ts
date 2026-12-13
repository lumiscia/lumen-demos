import {
  expressions as e,
  nodes as n,
  type EasingArg,
  type Expr,
  type NodeProps,
} from "@lumiscia/lumen-shared";

import type { Raster } from "./draw.js";

/** 0 before `start`, easing to 1 over `frames`. */
export const enter = (start: number, frames = 18, easing: EasingArg = "out_cubic"): Expr<number> =>
  e.tween(0, 1, start, frames, easing);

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
  const at = e.min(e.glyph.mul(stagger), e.glyph.div(e.glyph_count).mul(SPREAD)).add(start);
  return {
    glyph_offset: e.vec2(0, e.tween(by, 0, at, 26, "out_quart")),
    glyph_opacity: e.tween(0, 1, at, 14, "out_cubic"),
  };
}

/** `layer` easing out from `start`: it fades and sinks a few pixels. */
export function leave(layer: Raster, start: number, frames = 14): Raster {
  const out = enter(start, frames, "in_out_cubic");
  return n.opacity({
    opacity: out.mul(-1).add(1),
    source: n.transform({ translate_y: out.mul(10), source: layer }),
  });
}
