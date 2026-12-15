// Arc-length queries on SVG path data, through a detached path element.
const cache = new Map<string, SVGPathElement>();

function element(d: string) {
  let path = cache.get(d);
  if (!path) {
    path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    cache.set(d, path);
  }
  return path;
}

export const pathLength = (d: string) => element(d).getTotalLength();

/** The point a fraction `u` of the way along the path, as Lumen's `path_point` gives it. */
export function pathPoint(d: string, u: number): [number, number] {
  const path = element(d);
  const point = path.getPointAtLength(Math.min(Math.max(u, 0), 1) * path.getTotalLength());
  return [point.x, point.y];
}

/** A dash array that shows only the part of a path from `start` to `end`, as fractions. */
export function trim(d: string, start: number, end: number, dash?: readonly [number, number]) {
  const length = pathLength(d);
  const from = Math.max(0, start) * length;
  const to = Math.min(1, end) * length;
  if (to <= from) return `0 ${length + 1}`;
  if (!dash) return `0 ${from} ${to - from} ${length + 1}`;
  // Dashes keep their phase from the path's start, clipped to the visible range.
  const [on, off] = dash;
  const runs: number[] = [0];
  let cursor = 0;
  for (let at = 0; at < to; at += on + off) {
    const a = Math.max(at, from);
    const b = Math.min(at + on, to);
    if (b <= a) continue;
    runs.push(a - cursor, b - a);
    cursor = b;
  }
  runs.push(length + 1);
  return runs.join(" ");
}
