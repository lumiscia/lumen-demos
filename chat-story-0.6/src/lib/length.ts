import type { Expr, Num } from "@lumiscia/lumen-shared";

/**
 * A length in pixels plus whole multiples of lengths the engine measures, such as the height of
 * each message's text. Lengths add and compare exactly before anything is measured.
 */
export interface Length {
  readonly px: number;
  /** How many of each measured length it adds, by index. */
  readonly of: readonly number[];
}

export const px = (value: number): Length => ({ px: value, of: [] });

/** The measured length at `index`. */
export function measured(index: number): Length {
  const of = Array.from({ length: index + 1 }, (_, i) => (i === index ? 1 : 0));
  return { px: 0, of };
}

function combine(a: Length, b: Length, sign: 1 | -1): Length {
  const of = Array.from(
    { length: Math.max(a.of.length, b.of.length) },
    (_, i) => (a.of[i] ?? 0) + sign * (b.of[i] ?? 0),
  );
  return { px: a.px + sign * b.px, of };
}

export const plus = (a: Length, b: Length): Length => combine(a, b, 1);
export const minus = (a: Length, b: Length): Length => combine(a, b, -1);

export function isZero(length: Length): boolean {
  return Math.abs(length.px) < 1e-9 && length.of.every((count) => count === 0);
}

/** The length as a value, given what each measured length is. */
export function resolve(length: Length, sizes: readonly (Expr<number> | undefined)[]): Num {
  let sum: Expr<number> | undefined;
  length.of.forEach((count, i) => {
    const size = sizes[i];
    if (count === 0 || size === undefined) return;
    const term = count === 1 ? size : size.mul(count);
    sum = sum === undefined ? term : sum.add(term);
  });
  if (sum === undefined) return length.px;
  return length.px === 0 ? sum : sum.add(length.px);
}

/** The length taken `count` times. */
export const repeat = (length: Length, count: number): Length => ({
  px: length.px * count,
  of: length.of.map((n) => n * count),
});
