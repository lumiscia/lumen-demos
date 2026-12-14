import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

import { ramp } from "./lib/ramp.js";

export const FPS = 30;
export const FRAMES = 240;

/** The line draws on, the record is called out and held, then the line wipes off for the loop. */
export const DRAW_AT = 12;
export const DRAW_FRAMES = 132;
export const CALLOUT_AT = DRAW_AT + DRAW_FRAMES;
export const PULSE_AT = CALLOUT_AT + 8;
export const OUT_AT = 202;
export const ERASE_AT = 208;
export const ERASE_FRAMES = 24;

/** The share of the years the line has reached, from 0 at the first year to 1 at the last. */
export const drawn = e.tween(0, 1, DRAW_AT, DRAW_FRAMES, "in_out_sine");
/** The share of the years wiped off again from the left. */
export const erased = e.tween(0, 1, ERASE_AT, ERASE_FRAMES, "in_out_cubic");
/** Fades the annotations out before the wipe. */
export const leaving = e.tween(1, 0, OUT_AT, 10, "in_cubic");

const EDGE = 0.012;

/** 1 while the year at share `share` of the years is drawn and not yet wiped, easing in and out. */
export const present = (share: number): Expr<number> =>
  ramp(drawn, share * (1 - EDGE), EDGE).sub(ramp(erased, share * (1 - EDGE), EDGE));
