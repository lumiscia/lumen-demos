import { expressions as e, type EasingArg, type Expr, type Num } from "@lumiscia/lumen-shared";

/** The film's easing, cubic-bezier(.6, 0, .15, 1): a slow start and a long, soft landing. */
export const LANDING = e.cubic_bezier([0.6, 0], [0.15, 1]);
/** Even in and out, for things that pass through rather than land. */
export const PASSING = e.cubic_bezier([0.65, 0], [0.35, 1]);

/** 0 until `start` on `clock`, easing to 1 over `length` frames. */
export function eased(
  clock: Num,
  start: number,
  length: number,
  easing: EasingArg = LANDING,
): Expr<number> {
  return e.keyframes(clock, e.key(start, 0, easing), e.key(start + length, 1));
}

/** `values[i]` at whole `i`, in straight lines between: a lookup by an instance's index. */
export function table(index: Expr<number>, values: readonly number[]): Expr<number> {
  const [first, ...rest] = values.map((value, i) => e.key(i, value));
  if (first === undefined) throw new Error("`table` needs at least one value.");
  return e.keyframes(index, "linear", first, ...rest);
}

export interface Knot {
  readonly at: number;
  readonly value: number;
}

/** The curve through `knots`, in order of `at`, on `t`: continuous in speed, never overshooting. */
export function smooth(t: Num, knots: readonly Knot[]): Expr<number> {
  const [first, ...rest] = knots.map((knot) => e.key(knot.at, knot.value));
  if (first === undefined) throw new Error("`smooth` needs at least one knot.");
  return e.keyframes(t, "smooth", first, ...rest);
}
