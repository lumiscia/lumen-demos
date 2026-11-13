import {
  floor,
  frame,
  key,
  keyframes,
  vec2,
  when,
  type Condition,
  type Expr,
  type Key,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";

/** `1` while `condition` holds, else `0`. */
export function flag(condition: Condition): Expr<number> {
  return when(condition, 1, 0);
}

/** Whether the frame is in `[from, to)`. */
export function between(from: number, to: number): Expr<boolean> {
  return frame.gte(from).and(frame.lt(to));
}

/** The frame held for `n` frames at a time, which is what makes motion stutter. */
export function stepped(n = 2): Expr<number> {
  return floor(frame.div(n)).mul(n);
}

export function point(x: Num, y: Num): Vec2 | Expr<Vec2> {
  return typeof x === "number" && typeof y === "number" ? [x, y] : vec2(x, y);
}

export function minus(a: Num, b: number): Num {
  return typeof a === "number" ? a - b : a.sub(b);
}

/** Jumps to `peak` on each of `frames` and falls back to 0 over `decay` frames. */
export function pulse(frames: readonly number[], decay: number, peak = 1): Expr<number> {
  const keys: Expr<Key<number>>[] = [];
  [...frames]
    .sort((a, b) => a - b)
    .forEach((hit, i, sorted) => {
      keys.push(key(hit, peak, "out_cubic"));
      if (hit + decay < (sorted[i + 1] ?? Infinity)) {
        keys.push(key(hit + decay, 0, "hold"));
      }
    });
  return keyframes(frame, key(-1, 0, "hold"), ...keys);
}

/** Counts the `frames` that have passed: 0 before the first, then 1, 2 and so on. */
export function count(frames: readonly number[]): Expr<number> {
  return keyframes(
    frame,
    "hold",
    key(-1, 0),
    ...[...frames].sort((a, b) => a - b).map((hit, i) => key(hit, i + 1)),
  );
}

/** `values[i]` from `frames[i]` until the next. Before the first frame it is `values[0]`. */
export function steps(frames: readonly number[], values: readonly number[]): Expr<number> {
  return keyframes(
    frame,
    "hold",
    key(-1, values[0] ?? 0),
    ...frames.map((hit, i) => key(hit, values[i] ?? 0)),
  );
}

/** `steps` for text, which keys can't hold. */
export function words(frames: readonly number[], values: readonly string[]): string | Expr<string> {
  const last = values.length - 1;
  return values
    .slice(0, last)
    .reduceRight<string | Expr<string>>(
      (rest, value, i) => when(frame.lt(frames[i + 1] ?? 0), value, rest),
      values[last] ?? "",
    );
}
