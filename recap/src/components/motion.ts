import { expressions as e, type EasingArg, type Expr, type Num } from "@lumiscia/lumen-shared";

/** 0 before `start`, easing to 1 over `frames`. */
export const enter = (start: number, frames = 20, easing: EasingArg = "out_expo"): Expr<number> =>
  e.tween(0, 1, start, frames, easing);

/** Whole steps from 0 to `to`, from `start` over `frames`. */
export const countUp = (
  to: number,
  start: number,
  frames: number,
  easing: EasingArg = "out_expo",
): Expr<number> => e.min(to, e.floor(e.tween(0, to + 0.5, start, frames, easing)));

export interface Rise {
  /** Pixels each glyph rises into place from. */
  readonly by: Num;
  /** Frames between one glyph starting and the next. */
  readonly stagger?: number;
  /** Frames each glyph takes to settle. */
  readonly frames?: number;
}

/** A text node's glyph params that bring its glyphs up into place one after another from `start`. */
export function rise(start: number, { by, stagger = 1.2, frames = 20 }: Rise) {
  const at = e.glyph.mul(stagger).add(start);
  return {
    glyph_offset: e.vec2(0, e.tween(by, 0, at, frames, "out_expo")),
    glyph_opacity: e.tween(0, 1, at, frames * 0.4, "out_cubic"),
  };
}
