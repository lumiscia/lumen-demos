import { ease, glyph, tween, vec2, type Expr, type Vec2 } from "@lumiscia/lumen-sdk";

import { RESET_AT } from "../beats.js";

export interface Rise {
  readonly glyph_offset: Expr<Vec2>;
  readonly glyph_opacity: Expr<number>;
}

/** A text node's glyphs rising `by` pixels into place one after another from `start`. */
export function rise(start: number, by = 36, stagger = 1.1, frames = 18): Rise {
  const at = glyph.mul(stagger).add(start);
  return {
    glyph_offset: vec2(0, tween(by, 0, at, frames, ease.outCubic)),
    glyph_opacity: tween(0, 1, at, frames * 0.5, ease.outCubic),
  };
}

/** Opacity fading out `delay` frames after the film starts winding back. */
export const leave = (delay = 0): Expr<number> => tween(1, 0, RESET_AT + delay, 10, ease.inOutSine);
