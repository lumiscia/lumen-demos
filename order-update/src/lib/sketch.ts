import type { Pt, Stroke } from "./strokes.js";

/** How a hand draws: how far its line strays, and how far each redrawing strays from the last. */
export interface Hand {
  /** The same in every drawing: the line's own imperfection. */
  readonly wobble: number;
  /** Different in every drawing, so cycling them makes the line boil. */
  readonly boil: number;
}

export const HAND: Hand = { wobble: 3.2, boil: 2.2 };
/** Small drawings stray less. */
export const SMALL_HAND: Hand = { wobble: 1.2, boil: 1.1 };

function hash(seed: number, i: number): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

/** Smooth value noise in -1..1, varying about once per unit of `x`. */
function noise(seed: number, x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(seed, i) * (1 - u) + hash(seed, i + 1) * u;
}

const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/**
 * A sharp stroke's points with long straight runs split so the wobble can bend them, and the
 * indices of its original points, which stay corners. A closed stroke ends back on its first point.
 */
function subdivide(stroke: Stroke): { points: Pt[]; corners: Set<number> } {
  if (!stroke.sharp) return { points: [...stroke.points], corners: new Set() };
  const source = stroke.closed ? [...stroke.points, ...stroke.points.slice(0, 1)] : stroke.points;
  const points: Pt[] = [];
  const corners = new Set<number>();
  let previous: Pt | undefined;
  for (const point of source) {
    if (previous) {
      const from = previous;
      const pieces = Math.max(
        1,
        Math.round(Math.hypot(point[0] - from[0], point[1] - from[1]) / 70),
      );
      for (let k = 1; k <= pieces; k++) points.push(between(from, point, k / pieces));
    } else points.push(point);
    corners.add(points.length - 1);
    previous = point;
  }
  return { points, corners };
}

const r1 = (v: number): number => Math.round(v * 10) / 10;

/** Catmull-Rom through `points` as SVG cubic segments, clamped at the ends unless `wrap`. */
function cubic(points: readonly Pt[], wrap: boolean): string {
  const first = points[0];
  if (!first) return "";
  const n = points.length;
  const at = (i: number): Pt =>
    (wrap ? points[((i % n) + n) % n] : points[Math.max(0, Math.min(n - 1, i))]) ?? first;
  let d = "";
  for (let i = 0; i < (wrap ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** One stroke drawn by hand as SVG path data, nudged by smooth noise along its length. */
function drawn(stroke: Stroke, variant: number, seed: number, hand: Hand): string {
  const { points, corners } = subdivide(stroke);
  const redraw = seed + 1000 + variant * 7919;
  let travelled = 0;
  let previous: Pt | undefined;
  const nudged = points.map(([x, y]): Pt => {
    if (previous) travelled += Math.hypot(x - previous[0], y - previous[1]);
    previous = [x, y];
    const t = travelled / 130;
    return [
      x + noise(seed, t) * hand.wobble + noise(redraw, t * 1.7) * hand.boil,
      y + noise(seed + 1, t) * hand.wobble + noise(redraw + 1, t * 1.7) * hand.boil,
    ];
  });
  const first = nudged[0];
  if (!first) return "";
  if (stroke.closed && stroke.sharp) nudged[nudged.length - 1] = first;
  const head = `M ${r1(first[0])} ${r1(first[1])}`;
  const close = stroke.closed ? " Z" : "";
  if (!stroke.sharp) return head + cubic(nudged, stroke.closed) + close;
  // A smooth run from each corner to the next, so the corners stay sharp.
  let body = "";
  let from = 0;
  for (let i = 1; i < nudged.length; i++) {
    if (!corners.has(i)) continue;
    body += cubic(nudged.slice(from, i + 1), false);
    from = i;
  }
  return head + body + close;
}

/**
 * Each stroke as its own path data, drawn by hand. `variant` picks one of the redrawings and
 * `seed` the drawing; each stroke's noise follows from `seed` and its place in the list.
 */
export function sketchEach(
  strokes: readonly Stroke[],
  variant: number,
  seed: number,
  hand: Hand = HAND,
): string[] {
  return strokes.map((stroke, i) => drawn(stroke, variant, seed * 977 + i * 31, hand));
}

/** The strokes as one path, drawn by hand. */
export const sketch = (
  strokes: readonly Stroke[],
  variant: number,
  seed: number,
  hand: Hand = HAND,
): string => sketchEach(strokes, variant, seed, hand).join(" ");
