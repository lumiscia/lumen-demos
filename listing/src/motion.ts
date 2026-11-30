import {
  ease,
  glyph,
  glyphCount,
  min,
  nodes as n,
  tween,
  vec2,
  type Expr,
} from "@lumiscia/lumen-shared";

import type { Layer } from "./theme.js";

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

/** 0 before `at`, easing to 1 over `frames`. */
export const enter = (at: number, frames = 18): Expr<number> =>
  tween(0, 1, at, frames, ease.outCubic);

/**
 * Text params that lift each glyph `by` pixels into place, one after another from `at`. Long text
 * staggers faster, so the last glyph starts within `spread` frames.
 */
export function settle(at: number, by = 22, stagger = 0.9, spread = 16) {
  const start = min(glyph.mul(stagger), glyph.div(glyphCount).mul(spread)).add(at);
  return {
    glyph_offset: vec2(0, tween(by, 0, start, 26, ease.outQuart)),
    glyph_opacity: tween(0, 1, start, 14, ease.outCubic),
  };
}

/** A group that eases out from `at`: it fades and sinks a few pixels, ready for the loop. */
export const leave = (source: Layer, at: number, frames = 14): Layer => {
  const out = tween(0, 1, at, frames, ease.inOutCubic);
  return n.opacity({
    opacity: out.mul(-1).add(1),
    source: n.transform({ translate_y: out.mul(10), source }),
  });
};
