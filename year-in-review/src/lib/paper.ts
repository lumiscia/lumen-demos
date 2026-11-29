import {
  area,
  bounds,
  chords,
  clip,
  length,
  lerp,
  minus,
  plus,
  scale,
  type Point,
  type Ring,
} from "./geometry.js";
import { seeded, within } from "./random.js";

/** A piece of the sheet between creases, lit a touch lighter or darker than the paper. */
export interface Facet {
  readonly rings: readonly Ring[];
  readonly light: number;
}

/** A fold line across the sheet: `light` is how much brighter its left side is than its right. */
export interface Ridge {
  readonly from: Point;
  readonly to: Point;
  readonly light: number;
}

/** A cut, creased sheet of paper, in the outline's own coordinates. */
export interface Sheet {
  readonly outline: readonly Ring[];
  readonly facets: readonly Facet[];
  readonly ridges: readonly Ridge[];
}

export interface SheetOptions {
  readonly seed: number;
  readonly creases?: number;
  /** How far, in pixels, the cut edge strays from the drawn outline. */
  readonly rough?: number;
}

/** Smooth noise in -1..1 along a loop of `knots` random values. */
function loop(next: () => number, knots: number): (t: number) => number {
  const values = Array.from({ length: knots }, () => next() * 2 - 1);
  return (t) => {
    const x = ((t % knots) + knots) % knots;
    const i = Math.floor(x);
    const f = x - i;
    const k = (1 - Math.cos(Math.PI * f)) / 2;
    return (values[i] ?? 0) * (1 - k) + (values[(i + 1) % knots] ?? 0) * k;
  };
}

/** `ring` as if cut by hand: walked every few pixels and nudged in and out across the edge. */
function roughen(ring: Ring, next: () => number, rough: number): Ring {
  const edges = ring.map((a, i) => [a, ring[(i + 1) % ring.length] ?? a] as const);
  const perimeter = edges.reduce((sum, [a, b]) => sum + length(minus(b, a)), 0);
  const wobble = loop(next, Math.max(4, Math.round(perimeter / 52)));
  const cut: Point[] = [];
  let walked = 0;
  for (const [a, b] of edges) {
    const span = length(minus(b, a));
    if (span < 1e-6) continue;
    const normal: Point = [(b[1] - a[1]) / span, -(b[0] - a[0]) / span];
    const steps = Math.max(1, Math.ceil(span / 7));
    for (let k = 0; k < steps; k += 1) {
      const t = k / steps;
      const along = (walked + span * t) / 52;
      const nick = next() < 0.012 ? -1.8 : 0;
      const off = rough * (wobble(along) + (next() - 0.5) * 0.55 + nick);
      cut.push(plus(lerp(a, b, t), scale(normal, off)));
    }
    walked += span;
  }
  return cut;
}

interface Crease {
  readonly origin: Point;
  readonly direction: Point;
  readonly light: number;
}

function creases(outline: readonly Ring[], next: () => number, count: number): Crease[] {
  const { min, max } = bounds(outline);
  const size = minus(max, min);
  return Array.from({ length: count }, () => {
    const origin: Point = [
      min[0] + size[0] * within(next, 0.25, 0.75),
      min[1] + size[1] * within(next, 0.25, 0.75),
    ];
    let angle = within(next, 0, Math.PI);
    const off = ((angle * 180) / Math.PI) % 90;
    if (off < 9 || off > 81) angle += 0.3;
    const light = within(next, 0.05, 0.1) * (next() < 0.5 ? -1 : 1);
    return { origin, direction: [Math.cos(angle), Math.sin(angle)], light };
  });
}

/** Cuts `rings` by hand and folds the sheet along a few creases at odd angles. */
export function sheet(rings: readonly Ring[], options: SheetOptions): Sheet {
  const next = seeded(options.seed);
  const outline = rings.map((ring) => roughen(ring, next, options.rough ?? 2.4));
  const folds = creases(outline, next, options.creases ?? 3);
  const facets: Facet[] = [];
  for (let mask = 0; mask < 2 ** folds.length; mask += 1) {
    let pieces: readonly Ring[] = outline;
    let light = 0;
    folds.forEach((fold, i) => {
      const side = (mask >> i) & 1 ? 1 : -1;
      const normal: Point = [-fold.direction[1] * side, fold.direction[0] * side];
      pieces = pieces
        .map((ring) => clip(ring, fold.origin, normal))
        .filter((ring) => ring.length >= 3 && Math.abs(area(ring)) > 2);
      light += (side * fold.light) / 2;
    });
    if (pieces.some((ring) => area(ring) > 40)) {
      facets.push({ rings: pieces, light: light + (next() - 0.5) * 0.025 });
    }
  }
  const ridges = folds.flatMap((fold) =>
    chords(outline, fold.origin, fold.direction).map(([s0, s1]) => ({
      from: plus(fold.origin, scale(fold.direction, s0 + 3)),
      to: plus(fold.origin, scale(fold.direction, s1 - 3)),
      light: fold.light,
    })),
  );
  return { outline, facets, ridges };
}
