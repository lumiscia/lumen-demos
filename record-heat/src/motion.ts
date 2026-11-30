import { ease, max, min, tween, type Expr, type Num } from "@lumiscia/lumen-shared";

import { DRAW, DRAW_AT, ERASE, ERASE_AT, OUT_AT } from "./theme.js";

/** 0 until `value` reaches `at`, then rising linearly to 1 over `span`. */
export const ramp = (value: Expr<number>, at: Num, span: number): Expr<number> =>
  max(0, min(value.sub(at).div(span), 1));

/** How much of the line is drawn, as the fraction `trim_end` takes. */
export const drawn = tween(0, 1, DRAW_AT, DRAW, ease.inOutSine);
/** How much of the line has been wiped off from the left, as `trim_start` takes. */
export const erased = tween(0, 1, ERASE_AT, ERASE, ease.inOutCubic);

const EDGE = 0.012;

/** 1 for the part of the line that is on screen at fraction `along`, rising and falling softly. */
export const present = (along: number): Expr<number> =>
  ramp(drawn, along * (1 - EDGE), EDGE).sub(ramp(erased, along * (1 - EDGE), EDGE));

/** Fades annotations out before the wipe. */
export const leaving = tween(1, 0, OUT_AT, 10, ease.inCubic);
