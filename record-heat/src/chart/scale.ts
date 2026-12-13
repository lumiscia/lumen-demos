import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

import { GISTEMP } from "../data.js";
import { FIRST, LATEST } from "../facts.js";

/** The plot area in canvas pixels, and the anomaly range it spans in °C. */
export const PLOT = { left: 190, right: 1792, top: 300, bottom: 930 } as const;
const DOMAIN = { low: -0.7, high: 1.5 } as const;

/** How far `year` lies through the record, from 0 at the first year to 1 at the last. */
const share = (year: number): number => (year - FIRST.year) / (LATEST.year - FIRST.year);

export const x = (year: number): number => PLOT.left + share(year) * (PLOT.right - PLOT.left);
export const y = (anomaly: number): number =>
  PLOT.bottom - ((anomaly - DOMAIN.low) / (DOMAIN.high - DOMAIN.low)) * (PLOT.bottom - PLOT.top);

export const STEP = x(FIRST.year + 1) - x(FIRST.year);
export const ZERO_Y = y(0);

export interface Point {
  readonly year: number;
  readonly anomaly: number;
  readonly x: number;
  readonly y: number;
  /** How far the year lies through the record, as `drawn` measures it. */
  readonly share: number;
  /** How far along the line the point lies, as a stroke's trim measures it. */
  readonly along: number;
}

function measure(): Point[] {
  let length = 0;
  let previous: { x: number; y: number } | undefined;
  const placed = GISTEMP.map(({ year, anomaly }) => {
    const at = { x: x(year), y: y(anomaly) };
    if (previous) length += Math.hypot(at.x - previous.x, at.y - previous.y);
    previous = at;
    return { year, anomaly, ...at, share: share(year), distance: length };
  });
  return placed.map(({ distance, ...point }) => ({ ...point, along: distance / length }));
}

export const POINTS: readonly Point[] = measure();

for (const p of POINTS)
  if (p.y < PLOT.top || p.y > PLOT.bottom) throw new Error(`${p.year} falls outside the plot`);

export function pointOf(year: number): Point {
  const point = POINTS.find((p) => p.year === year);
  if (!point) throw new Error(`No data for ${year}`);
  return point;
}

export const LINE_PATH = POINTS.map(
  (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`,
).join(" ");

/** A point's `value` at share `t` of the record, interpolated linearly between years. */
export function acrossYears(t: Expr<number>, value: (point: Point) => number): Expr<number> {
  const [first, ...rest] = POINTS;
  if (!first) throw new Error("No data");
  return e.keyframes(
    t,
    e.key(first.share, value(first)),
    ...rest.map((p) => e.key(p.share, value(p))),
  );
}
