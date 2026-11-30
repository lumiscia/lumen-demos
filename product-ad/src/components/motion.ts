import { ease, tween, type Expr } from "@lumiscia/lumen-sdk";

import { CUE } from "../timing.js";

/** 0 before `at`, 1 once in over `frames`, and back to 0 as the ad clears for the loop. */
export const shown = (at: number, frames = 8): Expr<number> =>
  tween(0, 1, at, frames, ease.outCubic).sub(tween(0, 1, CUE.out, 10, ease.inCubic));

/** Pixels below rest: `by` before `at`, 0 once in, and dropping away again as the ad clears. */
export const rise = (at: number, by: number): Expr<number> =>
  tween(by, 0, at, 22, ease.outExpo).add(tween(0, by * 0.6, CUE.out, 10, ease.inCubic));

/** `from` before `at`, overshooting into 1 over `frames`. */
export const pop = (from: number, at: number, frames: number): Expr<number> =>
  tween(from, 1, at, frames, ease.outBack);
