import { GISTEMP, type Year } from "./data.js";
import { FIRST, LATEST } from "./facts.js";
import { DOMAIN, PLOT } from "./theme.js";

export const x = (year: number): number =>
  PLOT.left + ((year - FIRST.year) / (LATEST.year - FIRST.year)) * (PLOT.right - PLOT.left);

export const y = (anomaly: number): number =>
  PLOT.bottom - ((anomaly - DOMAIN.lo) / (DOMAIN.hi - DOMAIN.lo)) * (PLOT.bottom - PLOT.top);

export const STEP = x(FIRST.year + 1) - x(FIRST.year);
export const ZERO_Y = y(0);

export interface Point {
  readonly year: Year;
  readonly x: number;
  readonly y: number;
  /** How far along the line this point is, as the 0–1 fraction `trim_end` measures. */
  readonly along: number;
}

export const POINTS: readonly Point[] = (() => {
  let length = 0;
  const raw = GISTEMP.map((year, i) => {
    const px = x(year.year);
    const py = y(year.anomaly);
    if (i > 0) {
      const prev = GISTEMP[i - 1]!;
      length += Math.hypot(px - x(prev.year), py - y(prev.anomaly));
    }
    return { year, x: px, y: py, length };
  });
  return raw.map(({ year, x, y, length: at }) => ({ year, x, y, along: at / length }));
})();

export const pointOf = (year: number): Point => {
  const point = POINTS.find((p) => p.year.year === year);
  if (!point) throw new Error(`No data for ${year}`);
  return point;
};

export const LINE_DATA = POINTS.map(
  (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`,
).join(" ");

for (const p of POINTS)
  if (p.y < PLOT.top || p.y > PLOT.bottom) throw new Error(`${p.year.year} falls outside the plot`);
