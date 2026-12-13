import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

import { JOIN, OVERLAYS, SPLIT } from "../timing.js";

/** 0 at full frame and 1 in the cut's window, leaving and coming back `lag` frames late. */
export const inWindow = (lag: number): Expr<number> =>
  e
    .tween(0, 1, SPLIT.start + lag, SPLIT.frames, "in_out_expo")
    .sub(e.tween(0, 1, JOIN.start + lag, JOIN.frames, "in_out_cubic"));

/** A cut's overlays: in from `enter`, out with every other cut's. */
export const overlayOpacity = (enter: number): Expr<number> =>
  e.tween(0, 1, enter, 12, "out_cubic").sub(e.tween(0, 1, OVERLAYS.hide, 10, "in_cubic"));

/** Eases from `by` to 0 over the frames after `start`, for type settling into place. */
export const settle = (start: number, by: number): Expr<number> =>
  e.tween(by, 0, start, 18, "out_expo");
