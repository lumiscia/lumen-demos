/** Dark blue through magenta and orange to white: the only colour in the film. */
const HEAT: readonly (readonly [number, string])[] = [
  [0.0, "#05061a"],
  [0.16, "#1b2a96"],
  [0.34, "#3f5bd6"],
  [0.5, "#7a4cd8"],
  [0.63, "#cf3fb4"],
  [0.76, "#f6456a"],
  [0.88, "#ff8a3c"],
  [0.96, "#ffe0a0"],
  [1.0, "#ffffff"],
];

/** `HEAT` as an inline 1D LUT for `color_grade`. */
export function heatLut(samples = 48): string {
  const rows: string[] = [];
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    let hi = HEAT.findIndex(([at]) => at >= t);
    if (hi <= 0) {
      hi = 1;
    }
    const [a, from] = HEAT[hi - 1] as readonly [number, string];
    const [b, to] = HEAT[hi] as readonly [number, string];
    const k = (t - a) / (b - a);
    const channel = (at: number): string =>
      (
        (parseInt(from.slice(at, at + 2), 16) * (1 - k) + parseInt(to.slice(at, at + 2), 16) * k) /
        255
      ).toFixed(3);
    rows.push(`${channel(1)},${channel(3)},${channel(5)}`);
  }
  return `rgb1d:${rows.join("; ")}`;
}
