import {
  ease,
  floor,
  glyph,
  min,
  tween,
  vec2,
  type EasingArg,
  type Expr,
  type Num,
} from "@lumiscia/lumen-sdk";

/** 0 before `start`, easing to 1 over `frames`. */
export const enter = (start: number, frames = 20, easing: EasingArg = ease.outExpo): Expr<number> =>
  tween(0, 1, start, frames, easing);

/** Whole steps from 0 to `to`, from `start` over `frames`. */
export const countUp = (
  to: number,
  start: number,
  frames: number,
  easing: EasingArg = ease.outExpo,
): Expr<number> => min(to, floor(tween(0, to + 0.5, start, frames, easing)));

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
  const at = glyph.mul(stagger).add(start);
  return {
    glyph_offset: vec2(0, tween(by, 0, at, frames, ease.outExpo)),
    glyph_opacity: tween(0, 1, at, frames * 0.4, ease.outCubic),
  };
}
