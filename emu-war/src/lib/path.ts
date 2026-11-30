import { rotate, type Pt } from "./vec.js";

const num = (v: number) => `${Math.round(v * 10) / 10}`;

/** A point as path data. */
export const pt = ([x, y]: Pt): string => `${num(x)} ${num(y)}`;

/** Straight segments through `points`, left open. */
export const polyline = (points: readonly Pt[]): string => `M ${points.map(pt).join(" L ")}`;

/** A closed straight-sided outline. */
export const polygon = (points: readonly Pt[]): string => `${polyline(points)} Z`;

/**
 * A smooth closed loop through `points` (a Catmull-Rom spline as cubics). Where `straight(i)` is
 * true, the edge from point `i` to the next is a straight line instead.
 */
export function loop(
  points: readonly Pt[],
  straight: (i: number) => boolean = () => false,
): string {
  const count = points.length;
  const at = (i: number): Pt => points[((i % count) + count) % count]!;
  let d = `M ${pt(at(0))}`;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    if (straight(i)) {
      d += ` L ${pt(p2)}`;
      continue;
    }
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return `${d} Z`;
}

/** An ellipse turned `deg` degrees, always four cubics so that poses interpolate. */
export function ellipse(c: Pt, rx: number, ry: number, deg = 0): string {
  const k = 0.5523;
  const p = (x: number, y: number) => pt(rotate([c[0] + x, c[1] + y], c, deg));
  return [
    `M ${p(rx, 0)}`,
    `C ${p(rx, ry * k)} ${p(rx * k, ry)} ${p(0, ry)}`,
    `C ${p(-rx * k, ry)} ${p(-rx, ry * k)} ${p(-rx, 0)}`,
    `C ${p(-rx, -ry * k)} ${p(-rx * k, -ry)} ${p(0, -ry)}`,
    `C ${p(rx * k, -ry)} ${p(rx, -ry * k)} ${p(rx, 0)} Z`,
  ].join(" ");
}

export const circle = (c: Pt, r: number): string => ellipse(c, r, r);

/** A quadratic curve from `a` to `b`, pulled toward `c`. */
export const bend = (a: Pt, c: Pt, b: Pt): string => `M ${pt(a)} Q ${pt(c)} ${pt(b)}`;
