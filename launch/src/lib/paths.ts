import { seeded } from "./random.js";

type Point = readonly [x: number, y: number];

const coord = (v: number) => v.toFixed(1);

/** Path data of a closed polyline through `points`. */
export function polygon(points: readonly Point[]): string {
  return `M ${points.map(([x, y]) => `${coord(x)} ${coord(y)}`).join(" L ")} Z`;
}

/** Path data of a circle, as two arcs starting at its left. */
export function circlePath(cx: number, cy: number, r: number): string {
  const [left, right, radius] = [coord(cx - r), coord(cx + r), coord(r)];
  const arc = (x: string) => `A ${radius} ${radius} 0 1 1 ${x} ${coord(cy)}`;
  return `M ${left} ${coord(cy)} ${arc(right)} ${arc(left)} Z`;
}

/**
 * A closed outline of radius `radius * shape(theta)` about the origin, starting at the top. Every
 * outline has `points` vertices, so outlines of the same count morph into each other.
 */
export function polar(shape: (theta: number) => number, radius: number, points = 144): string {
  return polygon(
    Array.from({ length: points }, (_, k) => {
      const theta = -Math.PI / 2 + (2 * Math.PI * k) / points;
      const r = radius * shape(theta);
      return [r * Math.cos(theta), r * Math.sin(theta)] as const;
    }),
  );
}

/** A soft irregular blob centred on `cx, cy`, its wobble picked by `seed`. */
export function blob(cx: number, cy: number, radius: number, seed: number, points = 96): string {
  const random = seeded(seed);
  const waves = [2, 3, 5].map((k) => [k, 0.05 + 0.11 * random(), 2 * Math.PI * random()] as const);
  return polygon(
    Array.from({ length: points }, (_, i) => {
      const theta = (2 * Math.PI * i) / points;
      const wobble = waves.reduce((sum, [k, a, phase]) => sum + a * Math.sin(k * theta + phase), 0);
      const r = radius * (1 + wobble);
      return [cx + r * Math.cos(theta), cy + r * Math.sin(theta)] as const;
    }),
  );
}
