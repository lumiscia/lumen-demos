import {
  floor,
  frame,
  mod,
  nodes as n,
  type Expr,
  type NodeValue,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { BOIL_EVERY, BOIL_VARIANTS, type Hex } from "./theme.js";

export type Layer = NodeValue<"raster">;
export type Pt = readonly [number, number];

/** One pen stroke through `points`, either a smooth curve or straight runs with sharp corners. */
export interface Stroke {
  readonly points: readonly Pt[];
  readonly closed: boolean;
  readonly sharp: boolean;
}

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

export const line = (...points: Pt[]): Stroke => ({ points, closed: false, sharp: true });
export const poly = (points: readonly Pt[], closed = false): Stroke => ({
  points,
  closed,
  sharp: true,
});
export const curve = (...points: Pt[]): Stroke => ({ points, closed: false, sharp: false });
export const loop = (points: readonly Pt[]): Stroke => ({ points, closed: true, sharp: false });
export const rect = (x: number, y: number, w: number, h: number): Stroke =>
  poly(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    true,
  );
/** A dot, drawn as a stroke so short its round caps meet. */
export const dot = ([x, y]: Pt): Stroke => line([x, y], [x + 0.5, y]);

/** A ring of `count` points around `c`, its radius alternating by `bump` to make a scalloped edge. */
export function ring(c: Pt, rx: number, ry = rx, count = 14, bump = 0, turn = 0): Stroke {
  const points = Array.from({ length: count }, (_, i): Pt => {
    const a = turn + (i / count) * Math.PI * 2;
    const r = i % 2 === 0 ? 1 : 1 + bump;
    return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r];
  });
  return loop(points);
}

export const moved = (strokes: readonly Stroke[], dx: number, dy = 0): Stroke[] =>
  strokes.map((s) => ({ ...s, points: s.points.map(([x, y]): Pt => [x + dx, y + dy]) }));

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

/** Splits long straight runs so the wobble can bend them, keeping the given points as corners. */
function subdivide(stroke: Stroke): { points: Pt[]; corners: Set<number> } {
  if (!stroke.sharp) return { points: [...stroke.points], corners: new Set() };
  const src = stroke.closed ? [...stroke.points, stroke.points[0]!] : [...stroke.points];
  const points: Pt[] = [src[0]!];
  const corners = new Set([0]);
  for (let i = 1; i < src.length; i++) {
    const [a, b] = [src[i - 1]!, src[i]!];
    const pieces = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 70));
    for (let k = 1; k <= pieces; k++)
      points.push([a[0] + ((b[0] - a[0]) * k) / pieces, a[1] + ((b[1] - a[1]) * k) / pieces]);
    corners.add(points.length - 1);
  }
  return { points, corners };
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Catmull-Rom through `points` as cubic segments, clamped at the ends unless `wrap`. */
function cubic(points: readonly Pt[], wrap: boolean): string {
  const last = points.length - 1;
  const at = (i: number): Pt =>
    wrap
      ? points[((i % (last + 1)) + last + 1) % (last + 1)]!
      : points[Math.max(0, Math.min(last, i))]!;
  let d = "";
  const end = wrap ? last + 1 : last;
  for (let i = 0; i < end; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${r1(c1[0]!)} ${r1(c1[1]!)} ${r1(c2[0]!)} ${r1(c2[1]!)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

export interface Hand {
  /** How far the line strays from where it was meant to go, the same in every drawing. */
  readonly wobble: number;
  /** How far each redrawing strays from the last. */
  readonly boil: number;
}

export const HAND: Hand = { wobble: 3.2, boil: 2.2 };

/**
 * Each stroke as SVG path data, drawn by hand: every point is nudged by smooth noise along the
 * stroke, a fixed amount for the drawing's own imperfection and a further amount per `variant`.
 */
export function sketchEach(
  strokes: readonly Stroke[],
  variant: number,
  seed = 0,
  hand: Hand = HAND,
): string[] {
  return strokes.map((stroke, index) => {
    const s = seed * 977 + index * 31;
    const { points, corners } = subdivide(stroke);
    let travelled = 0;
    const drawn = points.map(([x, y], i): Pt => {
      if (i > 0) travelled += Math.hypot(x - points[i - 1]![0], y - points[i - 1]![1]);
      const t = travelled / 130;
      const v = 1000 + variant * 7919;
      return [
        x + noise(s, t) * hand.wobble + noise(s + v, t * 1.7) * hand.boil,
        y + noise(s + 1, t) * hand.wobble + noise(s + v + 1, t * 1.7) * hand.boil,
      ];
    });
    // A closed outline returns to exactly where it started.
    if (stroke.closed && stroke.sharp) drawn[drawn.length - 1] = drawn[0]!;
    const head = `M ${r1(drawn[0]![0])} ${r1(drawn[0]![1])}`;
    if (!stroke.sharp) return head + cubic(drawn, stroke.closed) + (stroke.closed ? " Z" : "");
    let body = "";
    let from = 0;
    for (let i = 1; i < drawn.length; i++) {
      if (!corners.has(i)) continue;
      body += cubic(drawn.slice(from, i + 1), false);
      from = i;
    }
    return head + body + (stroke.closed ? " Z" : "");
  });
}

/** The strokes as one path, drawn by hand. */
export const sketch = (
  strokes: readonly Stroke[],
  variant: number,
  seed = 0,
  hand: Hand = HAND,
): string => sketchEach(strokes, variant, seed, hand).join(" ");

/** Which drawing every boiling line shows: a new one every few frames, cycling. */
export const BOIL: Expr<number> = mod(floor(frame.div(BOIL_EVERY)), BOIL_VARIANTS);

export const VARIANTS = Array.from({ length: BOIL_VARIANTS }, (_, v) => v);

/** One layer per drawing, switched on the boil. */
export const boil = (make: (variant: number) => Layer): Layer =>
  n.switch({ selected_layer: BOIL, layers: VARIANTS.map(make) });

export interface Pen {
  readonly paint: Hex;
  readonly width: number;
  readonly position?: Expr<Vec2> | readonly [number, number];
  readonly opacity?: Num;
  readonly trimStart?: Num;
  readonly trimEnd?: Num;
  readonly rotation?: Num;
  readonly scale?: Expr<Vec2> | readonly [number, number];
}

/** A stroke-only path. */
export function ink(data: string, pen: Pen): Layer {
  return n.path({
    data,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: pen.paint,
    stroke_width: pen.width,
    ...(pen.position === undefined ? {} : { position: pen.position }),
    ...(pen.opacity === undefined ? {} : { opacity: pen.opacity }),
    ...(pen.trimStart === undefined ? {} : { trim_start: pen.trimStart }),
    ...(pen.trimEnd === undefined ? {} : { trim_end: pen.trimEnd }),
    ...(pen.rotation === undefined ? {} : { rotation: pen.rotation }),
    ...(pen.scale === undefined ? {} : { scale: pen.scale }),
  });
}
