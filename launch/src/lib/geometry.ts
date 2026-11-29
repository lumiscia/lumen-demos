import { seeded } from "./random.js";

/** `value` rounded to `digits` decimals, as `toFixed` rounds. */
export function fixed(value: number, digits = 0): number {
  return Number(value.toFixed(digits));
}

export function circleD(cx: number, cy: number, r: number): string {
  const f = (v: number) => v.toFixed(1);
  return `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
}

/** Closed polyline of radius * fn(theta), centred on the origin, starting at the top. */
export function polarD(fn: (theta: number) => number, radius: number, n = 144): string {
  const points = Array.from({ length: n }, (_, k) => {
    const th = -Math.PI / 2 + (2 * Math.PI * k) / n;
    const r = radius * fn(th);
    return `${(r * Math.cos(th)).toFixed(1)} ${(r * Math.sin(th)).toFixed(1)}`;
  });
  return `M ${points.join(" L ")} Z`;
}

/** A soft irregular blob as a closed polyline. */
export function blobD(cx: number, cy: number, radius: number, seed: number, n = 96): string {
  const rnd = seeded(seed);
  const waves = [2, 3, 5].map((k) => [k, rnd.uniform(0.05, 0.16), rnd.uniform(0, 6.28)] as const);
  const points = Array.from({ length: n }, (_, i) => {
    const th = (2 * Math.PI * i) / n;
    const r = radius * (1 + waves.reduce((sum, [k, a, ph]) => sum + a * Math.sin(k * th + ph), 0));
    return `${(cx + r * Math.cos(th)).toFixed(1)} ${(cy + r * Math.sin(th)).toFixed(1)}`;
  });
  return `M ${points.join(" L ")} Z`;
}
