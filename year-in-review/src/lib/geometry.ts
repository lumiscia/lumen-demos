export type Point = readonly [number, number];
/** A closed polygon. Outlines run clockwise on screen and the holes in them the other way. */
export type Ring = readonly Point[];

export const plus = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
export const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1];
const cross = (a: Point, b: Point): number => a[0] * b[1] - a[1] * b[0];
export const lerp = (a: Point, b: Point, t: number): Point => plus(a, scale(minus(b, a), t));
export const length = (a: Point): number => Math.hypot(a[0], a[1]);

/** Signed area: positive for a ring that runs clockwise on screen. */
export function area(ring: Ring): number {
  let total = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length] ?? a;
    total += cross(a, b);
  });
  return total / 2;
}

/** A ring's stretch on the kept side of a cut, from where it enters that side to where it leaves. */
type Run = Point[];

/**
 * The part of the region `rings` encloses on the side of the line through `origin` that `normal`
 * points to, as rings that share no edges: the line closes each piece only where it runs
 * through the region, so holes the line crosses open into the outline around them.
 */
export function cut(rings: readonly Ring[], origin: Point, normal: Point): Ring[] {
  const direction: Point = [-normal[1], normal[0]];
  const side = (p: Point): number => dot(minus(p, origin), normal);
  const kept: Ring[] = [];
  const runs: Run[] = [];
  for (const ring of rings) {
    const points: { point: Point; crossing?: "entry" | "exit" }[] = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length] ?? a;
      const [da, db] = [side(a), side(b)];
      if (da >= 0) points.push({ point: a });
      if (da >= 0 !== db >= 0) {
        points.push({ point: lerp(a, b, da / (da - db)), crossing: da >= 0 ? "exit" : "entry" });
      }
    });
    const first = points.findIndex((p) => p.crossing === "entry");
    if (first < 0) {
      if (points.length === ring.length) kept.push(ring);
      continue;
    }
    let run: Run = [];
    for (const { point, crossing } of [...points.slice(first), ...points.slice(0, first)]) {
      if (crossing === "entry") run = [];
      run.push(point);
      if (crossing === "exit") runs.push(run);
    }
  }

  // Along the line, the crossings pair up into the stretches that lie inside the region; each
  // joins one run's exit to the entry of the run that follows it round the piece.
  const ends = runs
    .flatMap((run, index) => [
      { index, entry: true, at: dot(run[0] ?? origin, direction) },
      { index, entry: false, at: dot(run[run.length - 1] ?? origin, direction) },
    ])
    .sort((a, b) => a.at - b.at);
  const following = new Map<number, number>();
  for (let k = 0; k + 1 < ends.length; k += 2) {
    const [a, b] = [ends[k], ends[k + 1]];
    if (a === undefined || b === undefined) continue;
    const [exit, entry] = a.entry ? [b, a] : [a, b];
    following.set(exit.index, entry.index);
  }
  const used = new Set<number>();
  runs.forEach((_, start) => {
    const piece: Point[] = [];
    for (let i: number | undefined = start; i !== undefined && !used.has(i); i = following.get(i)) {
      used.add(i);
      piece.push(...(runs[i] ?? []));
    }
    if (piece.length > 0) kept.push(piece);
  });
  return kept;
}

/** Whether `p` is inside `rings`, counting holes out. */
export function inside(rings: readonly Ring[], p: Point): boolean {
  let crossings = 0;
  for (const ring of rings) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length] ?? a;
      if (a[1] > p[1] !== b[1] > p[1]) {
        const x = a[0] + ((p[1] - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
        if (x > p[0]) crossings += 1;
      }
    });
  }
  return crossings % 2 === 1;
}

/**
 * The stretches of the line `origin + s * direction` that lie inside `rings`, as [from, to] in s.
 * Stretches shorter than `shortest` are dropped, so a ragged edge leaves no slivers.
 */
export function chords(
  rings: readonly Ring[],
  origin: Point,
  direction: Point,
  shortest = 12,
): [number, number][] {
  const crossings: number[] = [];
  for (const ring of rings) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length] ?? a;
      const edge = minus(b, a);
      const den = cross(direction, edge);
      if (Math.abs(den) < 1e-9) return;
      const s = cross(minus(a, origin), edge) / den;
      const u = cross(minus(a, origin), direction) / den;
      if (u >= 0 && u < 1) crossings.push(s);
    });
  }
  crossings.sort((a, b) => a - b);
  const spans: [number, number][] = [];
  crossings.slice(1).forEach((s1, i) => {
    const s0 = crossings[i] ?? s1;
    if (s1 - s0 < shortest) return;
    if (!inside(rings, plus(origin, scale(direction, (s0 + s1) / 2)))) return;
    spans.push([s0, s1]);
  });
  return spans;
}

export function bounds(rings: readonly Ring[]): { readonly min: Point; readonly max: Point } {
  const points = rings.flat();
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { min: [Math.min(...xs), Math.min(...ys)], max: [Math.max(...xs), Math.max(...ys)] };
}

/** SVG path data for the rings, one closed subpath each. */
export function pathData(rings: readonly Ring[]): string {
  return rings
    .map((ring) => `M ${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`)
    .join(" ");
}

/** SVG path data for open segments. */
export function lineData(segments: readonly (readonly [Point, Point])[]): string {
  return segments
    .map(
      ([a, b]) => `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`,
    )
    .join(" ");
}
