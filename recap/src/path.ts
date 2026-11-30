type Point = readonly [number, number];

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface FittedRoute {
  /** Smoothed SVG path data in canvas pixels. */
  readonly data: string;
  readonly start: Point;
  /** Canvas pixels per metre. */
  readonly scale: number;
  /** The route's length along its points, in kilometres. */
  readonly km: number;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Fits a route in metres into `box`, keeping its shape, and smooths it into cubic curves. */
export function fitRoute(route: readonly Point[], box: Box): FittedRoute {
  const xs = route.map((p) => p[0]);
  const ys = route.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const scale = Math.min(box.w / (maxX - minX || 1), box.h / (maxY - minY || 1));
  const dx = box.x + (box.w - (maxX - minX) * scale) / 2;
  const dy = box.y + (box.h - (maxY - minY) * scale) / 2;
  const points = route.map(([x, y]): Point => [dx + (x - minX) * scale, dy + (y - minY) * scale]);

  const last = points.length - 1;
  const closed = points[0]![0] === points[last]![0] && points[0]![1] === points[last]![1];
  const at = (i: number): Point => {
    if (closed) return points[((i % last) + last) % last]!;
    return points[Math.max(0, Math.min(last, i))]!;
  };
  let data = `M ${round(points[0]![0])} ${round(points[0]![1])}`;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    data += ` C ${round(c1[0]!)} ${round(c1[1]!)} ${round(c2[0]!)} ${round(c2[1]!)} ${round(p2[0])} ${round(p2[1])}`;
  }

  let metres = 0;
  for (let i = 1; i < route.length; i++) {
    metres += Math.hypot(route[i]![0] - route[i - 1]![0], route[i]![1] - route[i - 1]![1]);
  }
  return { data, start: points[0]!, scale, km: metres / 1000 };
}
