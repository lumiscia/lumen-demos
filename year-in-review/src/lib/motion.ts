import { expressions as e } from "@lumiscia/lumen-shared";
import type { EasingArg, Expr, Num } from "@lumiscia/lumen-shared";

import { SMOOTH } from "../theme.js";

/** A number as an expression, so it can take part in expression arithmetic. */
export const lift = (value: Num): Expr<number> =>
  typeof value === "number" ? e.expr<number>`${value}` : value;

/** 0 until frame `from`, 1 after `frames` more, eased between, at time `t`. */
export function eased(
  t: Expr<number>,
  from: number,
  frames: number,
  easing: EasingArg = SMOOTH,
): Expr<number> {
  return e.ease(easing, e.clamp(t.sub(from).div(frames), 0, 1));
}

export interface Move {
  readonly from: number;
  readonly frames: number;
  readonly by: number;
  readonly ease?: EasingArg;
}

/** `base` moved by each move in turn, at time `t`. Moves may overlap, so motion never stops. */
export function drift(t: Expr<number>, base: number, moves: readonly Move[]): Expr<number> {
  return moves.reduce(
    (value, move) => value.add(eased(t, move.from, move.frames, move.ease).mul(move.by)),
    lift(base),
  );
}

/** The log of `base` scaled by each move's factor in turn, at time `t`, so zooms compound evenly. */
export function logZoom(t: Expr<number>, base: number, moves: readonly Move[]): Expr<number> {
  return drift(
    t,
    Math.log(base),
    moves.map((move) => ({ ...move, by: Math.log(move.by) })),
  );
}
