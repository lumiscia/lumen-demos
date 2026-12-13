import { expressions as e, type Condition, type Expr, type Key } from "@lumiscia/lumen-shared";

/** `1` while `condition` holds, else `0`. */
export function flag(condition: Condition): Expr<number> {
  return e.when(condition, 1, 0);
}

/** Whether the frame is in `[from, to)`. */
export function between(from: number, to: number): Expr<boolean> {
  return e.frame.gte(from).and(e.frame.lt(to));
}

/** The frame held for `n` frames at a time, which is what makes motion stutter. */
export function stepped(n = 2): Expr<number> {
  return e.floor(e.frame.div(n)).mul(n);
}

/** Jumps to `peak` on each of `frames` and falls back to 0 over `decay` frames. */
export function pulse(frames: readonly number[], decay: number, peak = 1): Expr<number> {
  const sorted = [...frames].sort((a, b) => a - b);
  const keys: Expr<Key<number>>[] = sorted.flatMap((hit, i) =>
    hit + decay < (sorted[i + 1] ?? Infinity)
      ? [e.key(hit, peak, "out_cubic"), e.key(hit + decay, 0, "hold")]
      : [e.key(hit, peak, "out_cubic")],
  );
  return e.keyframes(e.frame, e.key(-1, 0, "hold"), ...keys);
}

/** Counts the `frames` that have passed: 0 before the first, then 1, 2 and so on. */
export function count(frames: readonly number[]): Expr<number> {
  const sorted = [...frames].sort((a, b) => a - b);
  return e.keyframes(e.frame, "hold", e.key(-1, 0), ...sorted.map((hit, i) => e.key(hit, i + 1)));
}

/** `values[i]` from `frames[i]` until the next; before the first frame it is `values[0]`. */
export function steps(frames: readonly number[], values: readonly number[]): Expr<number> {
  return e.keyframes(
    e.frame,
    "hold",
    e.key(-1, values[0] ?? 0),
    ...frames.map((hit, i) => e.key(hit, values[i] ?? 0)),
  );
}

/** `steps` for text. */
export function words(frames: readonly number[], values: readonly string[]): Expr<string> {
  return e.keyframes(
    e.frame,
    "hold",
    e.key(-1, values[0] ?? ""),
    ...frames.map((hit, i) => e.key(hit, values[i] ?? "")),
  );
}
