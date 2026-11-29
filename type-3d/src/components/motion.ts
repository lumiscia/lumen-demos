import {
  cubicBezier,
  key,
  keyframes,
  type EasingArg,
  type Expr,
  type Num,
} from "@lumiscia/lumen-shared";

/** The film's easing, cubic-bezier(.6, 0, .15, 1): a slow start and a long, soft landing. */
export const SMOOTH = cubicBezier([0.6, 0], [0.15, 1]);
/** Even in and out, for things that pass through rather than land. */
export const EVEN = cubicBezier([0.65, 0], [0.35, 1]);

/** 0 until `start` on `clock`, easing to 1 over `length` frames. */
export function eased(
  clock: Num,
  start: number,
  length: number,
  easing: EasingArg = SMOOTH,
): Expr<number> {
  return keyframes(clock, key(start, 0, easing), key(start + length, 1));
}

/** `values[i]` at whole `i`, in straight lines between: a lookup by an instance's index. */
export function table(index: Expr<number>, values: readonly number[]): Expr<number> {
  const [first, ...rest] = values.map((value, i) => key(i, value));
  if (first === undefined) throw new Error("`table` needs at least one value.");
  return keyframes(index, "linear", first, ...rest);
}

/** A value that moves to each `[at, value]` over `length` frames of `clock`, one move after another. */
export function moves(
  clock: Num,
  from: number,
  steps: readonly (readonly [number, number])[],
  length: number,
  easing: EasingArg = SMOOTH,
): Expr<number> {
  let last = from;
  const keys = steps.flatMap(([at, value]) => {
    const pair = [key(at, last, easing), key(at + length, value, easing)];
    last = value;
    return pair;
  });
  return keyframes(clock, key(-1e4, from, "hold"), ...keys);
}
