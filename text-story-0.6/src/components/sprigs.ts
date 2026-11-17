import { nodes as n, sin, time, vec2, type Num } from "@lumiscia/lumen-shared";

import { BLOOM, ramp } from "../timing.js";
import type { Layer } from "./bubble.js";

type Point = readonly [number, number];

export interface Sprig {
  /** The stem, a cubic from its root to its tip. */
  readonly stem: readonly [Point, Point, Point, Point];
  /** Where along the stem each leaf grows, its length, and which side it leans to. */
  readonly leaves: readonly (readonly [at: number, length: number, side: 1 | -1])[];
  /** The frame it starts growing. */
  readonly from: number;
}

/** Leaves and stems are drawn in pure red and green, which the ground paints in its palette. */
const LEAF = "#FF0000";
const STEM = "#00FF00";

const cubic = ([a, b, c, d]: Sprig["stem"], t: number): Point => {
  const u = 1 - t;
  const mix = (i: 0 | 1) =>
    u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  return [mix(0), mix(1)];
};

const heading = (stem: Sprig["stem"], t: number): number => {
  const [x0, y0] = cubic(stem, Math.max(0, t - 0.01));
  const [x1, y1] = cubic(stem, Math.min(1, t + 0.01));
  return (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
};

/** A leaf of `length` pointing up from the origin, and its midrib. */
const blade = (length: number): string => {
  const l = length;
  return `M 0 0 C ${0.46 * l} ${-0.22 * l} ${0.34 * l} ${-0.8 * l} 0 ${-l} C ${-0.34 * l} ${-0.8 * l} ${-0.46 * l} ${-0.22 * l} 0 0 Z`;
};
const rib = (length: number): string =>
  `M 0 ${-0.06 * length} Q ${0.05 * length} ${-0.5 * length} 0 ${-0.9 * length}`;

/** A stem that draws itself out from its root, with leaves that open along it as it passes. */
export function sprig({ stem, leaves, from }: Sprig): Layer[] {
  const [a, b, c, d] = stem;
  const grow = ramp(from + 22, 44, BLOOM);
  const path = `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`;
  const blades = leaves.flatMap(([at, length, side], i) => {
    const [x, y] = cubic(stem, at);
    const open = ramp(from + 10 + at * 40 + 14, 30, BLOOM);
    const sway: Num = sin(time.mul(1.3).add(i * 1.7 + from)).mul(4);
    const rotation = sway.add(heading(stem, at) + 90 + side * 48);
    const shared = { position: [x, y] as const, rotation, scale: vec2(open, open) };
    return [
      n.path({ data: blade(length), fill_paint: LEAF, ...shared }),
      n.path({
        data: rib(length),
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: STEM,
        stroke_width: 5,
        ...shared,
      }),
    ];
  });
  return [
    n.path({
      data: path,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: STEM,
      stroke_width: 9,
      trim_end: grow,
    }),
    ...blades,
  ];
}
