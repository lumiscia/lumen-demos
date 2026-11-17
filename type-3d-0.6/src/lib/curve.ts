import { cubicBezier, key, keyframes, type Expr, type Key, type Num } from "@lumiscia/lumen-shared";

type NumberKey = Expr<Key<number>>;

export interface Knot {
  readonly at: number;
  readonly value: number;
  /** Change per unit of `at` as the curve passes the knot, where the knots either side should not set it. */
  readonly slope?: number;
}

interface Slope extends Knot {
  readonly slope: number;
}

/** Catmull-Rom: a knot with no slope of its own leaves in the direction from the knot before it to the one after. */
function sloped(knots: readonly Knot[]): Slope[] {
  return knots.map((k, i) => {
    const a = knots[Math.max(0, i - 1)] ?? k;
    const b = knots[Math.min(knots.length - 1, i + 1)] ?? k;
    return { ...k, slope: k.slope ?? (b.at === a.at ? 0 : (b.value - a.value) / (b.at - a.at)) };
  });
}

function hermite(a: Slope, b: Slope, t: number): { value: number; slope: number } {
  const h = b.at - a.at;
  const s = (t - a.at) / h;
  const [s2, s3] = [s * s, s * s * s];
  const value =
    (2 * s3 - 3 * s2 + 1) * a.value +
    (s3 - 2 * s2 + s) * h * a.slope +
    (-2 * s3 + 3 * s2) * b.value +
    (s3 - s2) * h * b.slope;
  const slope =
    ((6 * s2 - 6 * s) * a.value +
      (3 * s2 - 4 * s + 1) * h * a.slope +
      (-6 * s2 + 6 * s) * b.value +
      (3 * s2 - 2 * s) * h * b.slope) /
    h;
  return { value, slope };
}

/**
 * Keys for one cubic span. A cubic-bezier easing with its handles at a third and two thirds across
 * is any cubic from 0 to 1, so the span is exact; a span that starts and ends level is split until
 * it is not.
 */
function span(a: Slope, b: Slope): NumberKey[] {
  const rise = b.value - a.value;
  const h = b.at - a.at;
  if (Math.abs(rise) < 1e-5) {
    if ((Math.abs(a.slope * h) < 1e-5 && Math.abs(b.slope * h) < 1e-5) || h < 0.5)
      return [key(a.at, a.value, "linear")];
    const at = (a.at + b.at) / 2;
    const middle = { at, ...hermite(a, b, at) };
    return [...span(a, middle), ...span(middle, b)];
  }
  const round = (x: number) => Math.round(x * 1e5) / 1e5;
  const ease = cubicBezier(
    [1 / 3, round((a.slope * h) / rise / 3)],
    [2 / 3, round(1 - (b.slope * h) / rise / 3)],
  );
  return [key(round(a.at), round(a.value), ease)];
}

/** The value at `t` of the smooth curve through `knots`, as `curve` draws it. */
export function sample(knots: readonly Knot[], t: number): number {
  const s = sloped(knots);
  const next = s.findIndex((knot) => knot.at > t);
  const i = next < 0 ? s.length - 1 : Math.max(1, next);
  const [a, b] = [s[i - 1], s[i]];
  if (!a || !b) throw new Error("`sample` needs at least two knots.");
  return hermite(a, b, t).value;
}

/** The smooth curve through `knots`, as an expression of `t`. Knots are in order of `at`. */
export function curve(t: Num, knots: readonly Knot[]): Expr<number> {
  const s = sloped(knots);
  const keys = s.slice(0, -1).flatMap((a, i) => span(a, s[i + 1] as Slope));
  const last = s[s.length - 1];
  if (last === undefined) throw new Error("`curve` needs at least one knot.");
  const [first, ...rest]: NumberKey[] = [...keys, key(last.at, last.value, "hold")];
  return keyframes(t, first as NumberKey, ...rest);
}
