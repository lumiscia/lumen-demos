import { between, either, seeded } from "./random.js";

export type Point = readonly [number, number];
export type Polygon = readonly Point[];

/** A fold across the sheet: a point on its line, the line's direction in radians, and its fold. */
export interface Crease {
  readonly at: Point;
  readonly angle: number;
  /** How far the paper either side tilts; positive folds are ridges that catch the light. */
  readonly fold: number;
}

/** How lit a facet is, in thirds: negative tones are shaded, positive ones lit. */
export type Tone = -3 | -2 | -1 | 1 | 2 | 3;

export const TONES: readonly Tone[] = [-3, -2, -1, 1, 2, 3];

/** A soft bend across the sheet: a band `width` wide about a line, lit or shaded. */
export interface Bend {
  readonly at: Point;
  readonly angle: number;
  readonly lit: boolean;
}

/** Width of every bend, and of the fade either side of its middle. */
export const BEND = 170;

/** A creased sheet as path data: its outline, its facets by tone, its fold lines and its bends. */
export interface Paper {
  readonly outline: string;
  readonly facets: ReadonlyMap<Tone, string>;
  readonly ridges: string;
  readonly valleys: string;
  /** The bends that catch the light, and those that fall into shade. */
  readonly bends: { readonly lit: string; readonly shaded: string };
}

export interface Raggedness {
  /** Pixels between points along the edge, and how far each strays from the straight line. */
  readonly step: number;
  readonly amp: number;
  /** A slow wobble across the whole edge, in pixels. */
  readonly sway?: number;
}

/** Points from `a` toward `b`, `b` excluded, wandering off the line like a hand-cut edge. */
export function ragged(a: Point, b: Point, edge: Raggedness, next: () => number): Point[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const count = Math.max(1, Math.round(length / edge.step));
  const normal = [-dy / length, dx / length] as const;
  const sway = edge.sway ?? 0;
  const phase = next() * Math.PI * 2;
  const points: Point[] = [a];
  let drift = 0;
  for (let i = 1; i < count; i += 1) {
    const t = (i + (next() - 0.5) * 0.6) / count;
    drift = drift * 0.55 + (next() - 0.5) * 2 * edge.amp;
    const nick = next() < 0.05 ? (next() - 0.5) * 4 * edge.amp : 0;
    const off = drift + nick + sway * Math.sin(t * Math.PI * 2.3 + phase) * Math.sin(t * Math.PI);
    points.push([a[0] + dx * t + normal[0] * off, a[1] + dy * t + normal[1] * off]);
  }
  return points;
}

const side = (crease: Crease, p: Point): number =>
  Math.cos(crease.angle) * (p[1] - crease.at[1]) - Math.sin(crease.angle) * (p[0] - crease.at[0]);

function clip(polygon: Polygon, crease: Crease, sign: 1 | -1): Point[] {
  const out: Point[] = [];
  polygon.forEach((p, i) => {
    const q = polygon[(i + 1) % polygon.length] as Point;
    const sp = side(crease, p) * sign;
    const sq = side(crease, q) * sign;
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
}

function area(polygon: Polygon): number {
  return Math.abs(
    polygon.reduce((sum, p, i) => {
      const q = polygon[(i + 1) % polygon.length] as Point;
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) / 2,
  );
}

const fixed = (p: Point): string => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** Closed path data for a polygon. */
export const shape = (polygon: Polygon): string => `M ${polygon.map(fixed).join(" L ")} Z`;

/** The part of a crease's line inside the outline, pulled in from the edge by `inset`. */
function span(
  outline: Polygon,
  crease: Crease,
  inset: number,
): readonly [Point, Point] | undefined {
  const dir = [Math.cos(crease.angle), Math.sin(crease.angle)] as const;
  const along: number[] = [];
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length] as Point;
    const sp = side(crease, p);
    const sq = side(crease, q);
    if (sp >= 0 === sq >= 0) return;
    const t = sp / (sp - sq);
    const x = p[0] + (q[0] - p[0]) * t - crease.at[0];
    const y = p[1] + (q[1] - p[1]) * t - crease.at[1];
    along.push(x * dir[0] + y * dir[1]);
  });
  if (along.length < 2) return undefined;
  const from = Math.min(...along) + inset;
  const to = Math.max(...along) - inset;
  if (to <= from) return undefined;
  const at = (s: number): Point => [crease.at[0] + dir[0] * s, crease.at[1] + dir[1] * s];
  return [at(from), at(to)];
}

/** The part of `outline` within `width / 2` of a line. */
function band(outline: Polygon, { at, angle }: Bend, width: number): Point[] {
  const normal = [-Math.sin(angle), Math.cos(angle)] as const;
  const shifted = (by: number): Crease => ({
    at: [at[0] + normal[0] * by, at[1] + normal[1] * by],
    angle,
    fold: 0,
  });
  return clip(clip(outline, shifted(width / 2), -1), shifted(-width / 2), 1);
}

/**
 * `outline` cut into facets along `creases`, each facet lit by how the folds around it tilt, with
 * a soft band of light or shade along each of `bends`.
 */
export function creased(
  outline: Polygon,
  creases: readonly Crease[],
  bends: readonly Bend[] = [],
): Paper {
  let cells: { polygon: Point[]; tilt: number }[] = [{ polygon: [...outline], tilt: 0 }];
  for (const crease of creases) {
    cells = cells.flatMap(({ polygon, tilt }) =>
      ([1, -1] as const)
        .map((sign) => ({ polygon: clip(polygon, crease, sign), tilt: tilt + sign * crease.fold }))
        .filter((cell) => cell.polygon.length >= 3 && area(cell.polygon) > 4),
    );
  }
  const mean = cells.reduce((sum, cell) => sum + cell.tilt, 0) / Math.max(cells.length, 1);
  const peak = Math.max(...cells.map((cell) => Math.abs(cell.tilt - mean)), 1e-6);
  const facets = new Map<Tone, string[]>();
  for (const { polygon, tilt } of cells) {
    const tone = Math.round(((tilt - mean) / peak) * 3) as Tone | 0;
    if (tone === 0) continue;
    facets.set(tone, [...(facets.get(tone) ?? []), shape(polygon)]);
  }
  const lines = (keep: (crease: Crease) => boolean) =>
    creases
      .filter(keep)
      .flatMap((crease) => {
        const found = span(outline, crease, 3);
        return found === undefined ? [] : [`M ${fixed(found[0])} L ${fixed(found[1])}`];
      })
      .join(" ");
  return {
    outline: shape(outline),
    facets: new Map([...facets].map(([tone, parts]) => [tone, parts.join(" ")])),
    ridges: lines((crease) => crease.fold > 0),
    valleys: lines((crease) => crease.fold < 0),
    bends: {
      lit: bends
        .filter((bend) => bend.lit)
        .map((bend) => shape(band(outline, bend, BEND)))
        .join(" "),
      shaded: bends
        .filter((bend) => !bend.lit)
        .map((bend) => shape(band(outline, bend, BEND)))
        .join(" "),
    },
  };
}

export interface StripOptions {
  /** Length of the strip from its start, and its thickness about its centre line. */
  readonly length: number;
  readonly thickness: number;
  readonly seed: number;
  /** How far the strip runs back past its start, where it stays hidden. */
  readonly tail: number;
  /** Whether it is folded along its length as well as across. */
  readonly lengthwise?: boolean;
}

const EDGE: Raggedness = { step: 18, amp: 1.5 };
const TIP: Raggedness = { step: 11, amp: 1.3 };

/**
 * A strip of paper cut by hand and folded: across it every couple of hundred pixels, along it in
 * long shallow diagonals, and bent softly here and there.
 */
export function strip({ length, thickness, seed, tail, lengthwise = true }: StripOptions): Paper {
  const next = seeded(seed);
  const half = thickness / 2;
  const skew = between(next, 3, 9) * either(next);
  const a: Point = [-tail, -half];
  const b: Point = [length + skew, -half];
  const tip: Point = [length + between(next, -2, 2), between(next, -0.2, 0.2) * half];
  const c: Point = [length - skew, half];
  const d: Point = [-tail, half];
  const outline = [
    ...ragged(a, b, EDGE, next),
    ...ragged(b, tip, TIP, next),
    ...ragged(tip, c, TIP, next),
    ...ragged(c, d, EDGE, next),
  ];
  const creases: Crease[] = [];
  let sign: number = either(next);
  for (let u = between(next, 50, 110); u < length - 45; u += between(next, 140, 260)) {
    const lean = between(next, 0.24, 0.78) * either(next);
    sign = next() < 0.7 ? -sign : sign;
    creases.push({
      at: [u, between(next, -0.3, 0.3) * half],
      angle: Math.PI / 2 + lean,
      fold: sign * between(next, 0.4, 1),
    });
  }
  if (lengthwise) {
    const long = Math.max(1, Math.floor(length / 650));
    for (let i = 0; i < long; i += 1) {
      const slope =
        long === 1 && length < 650 ? between(next, 0.01, 0.03) : between(next, 0.05, 0.1);
      creases.push({
        at: [length * ((i + between(next, 0.25, 0.75)) / long), between(next, -0.3, 0.3) * half],
        angle: slope * either(next),
        fold: between(next, 0.5, 0.9) * either(next),
      });
    }
  }
  const bends: Bend[] = [];
  for (let u = between(next, 120, 320); u < length - 60; u += between(next, 380, 560)) {
    bends.push({
      at: [u, 0],
      angle: Math.PI / 2 + between(next, 0.3, 0.7) * either(next),
      lit: next() < 0.5,
    });
  }
  return creased(outline, creases, bends);
}
