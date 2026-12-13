/**
 * Keyframe tracks built from values sampled in TypeScript. A value that never changes is returned
 * as it is, so a still figure writes plain params.
 */
import { expressions as e, type Expr, type Vec2 } from "@lumiscia/lumen-shared";

/** `items` as a list known to have a first item. */
function nonEmpty<T>(items: readonly T[]): readonly [T, ...T[]] {
  const [first, ...rest] = items;
  if (first === undefined) throw new Error("expected at least one item");
  return [first, ...rest];
}

const unchanging = <T>(values: readonly T[], same: (a: T, b: T) => boolean): boolean =>
  values.every((v) => same(v, values[0]!));

const near = (a: number, b: number) => Math.abs(a - b) < 0.001;

/** A number eased smoothly through its value at each of `times`. */
export function smoothNumber(
  times: readonly number[],
  values: readonly number[],
): number | Expr<number> {
  if (unchanging(values, near)) return values[0]!;
  return e.keyframes(e.frame, "smooth", ...nonEmpty(times.map((t, i) => e.key(t, values[i]!))));
}

/** A point eased smoothly through its value at each of `times`. */
export function smoothPoint(times: readonly number[], values: readonly Vec2[]): Vec2 | Expr<Vec2> {
  if (unchanging(values, (a, b) => near(a[0], b[0]) && near(a[1], b[1]))) return values[0]!;
  return e.keyframes(e.frame, "smooth", ...nonEmpty(times.map((t, i) => e.key(t, values[i]!))));
}

/** Path data morphing linearly between its shape at each of `times`. */
export function morph(times: readonly number[], values: readonly string[]): string | Expr<string> {
  if (unchanging(values, (a, b) => a === b)) return values[0]!;
  return e.keyframes(e.frame, ...nonEmpty(times.map((t, i) => e.key(t, values[i]!))));
}

/** A number that jumps to each step's value on its frame. */
export function stepped(steps: readonly (readonly [at: number, value: number])[]): Expr<number> {
  return e.keyframes(e.frame, "hold", ...nonEmpty(steps.map(([at, value]) => e.key(at, value))));
}

/** Text that switches to each step's text on its frame. */
export function steppedText(steps: readonly (readonly [at: number, text: string])[]): Expr<string> {
  return e.keyframes(e.frame, "hold", ...nonEmpty(steps.map(([at, text]) => e.key(at, text))));
}
