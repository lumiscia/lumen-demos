import { expressions as e, type Expr, type Vec2 } from "@lumiscia/lumen-shared";

import { RESET_AT } from "../beats.js";

export interface Rise {
  readonly glyph_offset: Expr<Vec2>;
  readonly glyph_opacity: Expr<number>;
}

/** A text node's glyphs rising `by` pixels into place one after another from `start`. */
export function rise(start: number, by = 36, stagger = 1.1, frames = 18): Rise {
  const at = e.glyph.mul(stagger).add(start);
  return {
    glyph_offset: e.vec2(0, e.tween(by, 0, at, frames, "out_cubic")),
    glyph_opacity: e.tween(0, 1, at, frames * 0.5, "out_cubic"),
  };
}

/** Opacity fading out `delay` frames after the film starts winding back. */
export const leave = (delay = 0): Expr<number> =>
  e.tween(1, 0, RESET_AT + delay, 10, "in_out_sine");
