import { HEAT } from "../theme.js";

const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16) / 255;

/** `HEAT` as an inline 1D LUT on a 0..1 scale; `reverse` maps white to the darkest stop. */
export function heatLut(reverse = false, samples = 48): string {
  const rows = Array.from({ length: samples }, (_, i) => {
    const t = reverse ? 1 - i / (samples - 1) : i / (samples - 1);
    const hi = Math.max(
      1,
      HEAT.findIndex(([at]) => at >= t),
    );
    const [a, from] = HEAT[hi - 1] as readonly [number, string];
    const [b, to] = HEAT[hi] as readonly [number, string];
    const k = (t - a) / (b - a);
    return [1, 3, 5]
      .map((at) => (channel(from, at) * (1 - k) + channel(to, at) * k).toFixed(3))
      .join(",");
  });
  return `rgb1d:${rows.join(";")}`;
}
