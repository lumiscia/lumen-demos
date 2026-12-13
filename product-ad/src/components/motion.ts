import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

import { CUE } from "../timing.js";

/** 0 before `at`, 1 once in over `frames`, and back to 0 as the ad clears for the loop. */
export const shown = (at: number, frames = 8): Expr<number> =>
  e.tween(0, 1, at, frames, "out_cubic").sub(e.tween(0, 1, CUE.out, 10, "in_cubic"));

/** Pixels below rest: `by` before `at`, 0 once in, and dropping away again as the ad clears. */
export const rise = (at: number, by: number): Expr<number> =>
  e.tween(by, 0, at, 22, "out_expo").add(e.tween(0, by * 0.6, CUE.out, 10, "in_cubic"));

/** `from` before `at`, overshooting into 1 over `frames`. */
export const pop = (from: number, at: number, frames: number): Expr<number> =>
  e.tween(from, 1, at, frames, "out_back");
