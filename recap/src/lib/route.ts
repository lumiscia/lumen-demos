import type { Vec2 } from "@lumiscia/lumen-shared";

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface FittedRoute {
  /** SVG path data in canvas pixels, smoothed through every point. */
  readonly data: string;
  readonly start: Vec2;
}

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Fits a route of points in metres into `box`, centred and keeping its shape, and smooths it
 * into Catmull-Rom curves. A route that ends where it started is smoothed round the join.
 */
export function fitRoute(route: readonly Vec2[], box: Box): FittedRoute {
  const xs = route.map(([x]) => x);
  const ys = route.map(([, y]) => y);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const [spanX, spanY] = [Math.max(...xs) - minX || 1, Math.max(...ys) - minY || 1];
  const scale = Math.min(box.w / spanX, box.h / spanY);
  const dx = box.x + (box.w - spanX * scale) / 2;
  const dy = box.y + (box.h - spanY * scale) / 2;
  const points = route.map(([x, y]): Vec2 => [dx + (x - minX) * scale, dy + (y - minY) * scale]);

  const first = points[0] ?? [0, 0];
  const last = points.length - 1;
  const end = points[last] ?? first;
  const closed = last > 0 && first[0] === end[0] && first[1] === end[1];
  const at = (i: number): Vec2 =>
    (closed ? points[((i % last) + last) % last] : points[Math.max(0, Math.min(last, i))]) ?? first;

  let data = `M ${round(first[0])} ${round(first[1])}`;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6].map(round);
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6].map(round);
    data += ` C ${c1.join(" ")} ${c2.join(" ")} ${round(p2[0])} ${round(p2[1])}`;
  }
  return { data, start: first };
}
