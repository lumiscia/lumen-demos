import { moves, type EasingArg, type Expr } from "@lumiscia/lumen-shared";
import { SMOOTH } from "../timing.js";

/** An eased move of `by` over `frames` frames from `start`. */
export interface Move {
  readonly by: number;
  readonly start: number;
  readonly frames: number;
  readonly ease?: EasingArg;
}

/**
 * A value that drifts at a constant rate from `from` to `to` over `frames`, so it never settles,
 * with each of `extra` laid over it.
 */
export function drift(from: number, to: number, frames: number, ...extra: Move[]): Expr<number> {
  return moves(from, [
    { by: to - from, start: 0, duration: frames },
    ...extra.map(({ by, start, frames: duration, ease }) => ({
      by,
      start,
      duration,
      ease: ease ?? SMOOTH,
    })),
  ]);
}
