import { ease, nodes as n, tween, type Expr } from "@lumiscia/lumen-shared";

import { CUE, type Layer } from "./theme.js";

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

/** 0 before `at`, 1 once in, and back to 0 as the ad resets for the loop. */
export const shown = (at: number, lag: number, length = 8): Expr<number> =>
  tween(0, 1, at + lag, length, ease.outCubic).sub(tween(0, 1, CUE.out + lag, 10, ease.inCubic));

/** Pixels below rest: `by` before `at`, 0 once in, and falling away again on the reset. */
export const rise = (at: number, lag: number, by: number): Expr<number> =>
  tween(by, 0, at + lag, 22, ease.outExpo).add(tween(0, by * 0.6, CUE.out + lag, 10, ease.inCubic));

/** Moves a layer down by `y` pixels and fades it by `opacity`. */
export const place = (source: Layer, y: Expr<number>, opacity: Expr<number>): Layer =>
  n.opacity({ opacity, source: n.transform({ translate_y: y, source }) });
