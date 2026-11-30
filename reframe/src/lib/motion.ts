import { ease, tween, type Expr } from "@lumiscia/lumen-sdk";

import { JOIN, OVERLAYS, SPLIT } from "../timing.js";

/** 0 at full frame and 1 in the cut's window, leaving and coming back `lag` frames late. */
export const inWindow = (lag: number): Expr<number> =>
  tween(0, 1, SPLIT.start + lag, SPLIT.frames, ease.inOutExpo).sub(
    tween(0, 1, JOIN.start + lag, JOIN.frames, ease.inOutCubic),
  );

/** A cut's overlays: in from `enter`, out with every other cut's. */
export const overlayOpacity = (enter: number): Expr<number> =>
  tween(0, 1, enter, 12, ease.outCubic).sub(tween(0, 1, OVERLAYS.hide, 10, ease.inCubic));

/** Eases from `by` to 0 over the frames after `start`, for type settling into place. */
export const settle = (start: number, by: number): Expr<number> =>
  tween(by, 0, start, 18, ease.outExpo);
