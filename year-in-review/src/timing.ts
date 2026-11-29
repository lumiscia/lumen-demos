import { clamp, cubicBezier, ease, expr, pow } from "@lumiscia/lumen-shared";
import type { EasingArg, Expr, Num } from "@lumiscia/lumen-shared";

import { BEAT } from "./theme.js";

/** The frame a beat lands on. */
export const at = (beat: number): number => Math.round(beat * BEAT);

/** The house ease, cubic-bezier(.6, 0, .15, 1): a slow start and a long, soft landing. */
export const SMOOTH = cubicBezier([0.6, 0], [0.15, 1]);
/** For things that grow in from nothing. */
export const BLOOM = cubicBezier([0.3, 0], [0.12, 1]);
/** The camera click: it starts quickly and eases out long into its settle. */
export const CLICK = cubicBezier([0.1, 0.75], [0.12, 1]);
/** A move that gathers speed into a cut and leaves at twice its average speed. */
export const GATHER = cubicBezier([0.5, 0], [0.75, 0.5]);

/** A number as an expression, for function bodies that must return one. */
export const constant = (value: Num): Expr<number> =>
  typeof value === "number" ? expr<number>(String(value)) : value;

/** 0 until frame `from`, 1 after `frames` more, eased between, at time `t`. */
export function eased(
  t: Expr<number>,
  from: number,
  frames: number,
  easing: EasingArg = SMOOTH,
): Expr<number> {
  return ease(easing, clamp(t.sub(from).div(frames), 0, 1));
}

export interface Move {
  readonly from: number;
  readonly frames: number;
  readonly by: Num;
  readonly ease?: EasingArg;
}

/** `base` moved by each move in turn, at time `t`. Moves may overlap, so motion never stops. */
export function drift(t: Expr<number>, base: Num, moves: readonly Move[]): Expr<number> {
  return moves.reduce<Expr<number>>(
    (value, move) => value.add(eased(t, move.from, move.frames, move.ease).mul(move.by)),
    constant(base),
  );
}

/** `base` scaled by each move's factor in turn, at time `t`, so zooms compound evenly. */
export function zooms(t: Expr<number>, base: number, moves: readonly Move[]): Expr<number> {
  return pow(Math.E, logZooms(t, base, moves));
}

/** The natural log of `zooms`, whose rate of change is how fast the zoom feels. */
export function logZooms(t: Expr<number>, base: number, moves: readonly Move[]): Expr<number> {
  const factor = (by: Num): number => {
    if (typeof by !== "number") throw new Error("Zoom factors must be numbers.");
    return Math.log(by);
  };
  return drift(
    t,
    Math.log(base),
    moves.map((move) => ({ ...move, by: factor(move.by) })),
  );
}
