import type { Hex } from "../theme.js";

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

/** The red, green and blue of `HEAT` at `t` of the way along it, each out of 255. */
function sample(t: number): readonly [number, number, number] {
  let hi = HEAT.findIndex(([at]) => at >= t);
  if (hi <= 0) {
    hi = 1;
  }
  const [a, from] = HEAT[hi - 1] as readonly [number, string];
  const [b, to] = HEAT[hi] as readonly [number, string];
  const k = (t - a) / (b - a);
  const channel = (at: number): number =>
    parseInt(from.slice(at, at + 2), 16) * (1 - k) + parseInt(to.slice(at, at + 2), 16) * k;
  return [channel(1), channel(3), channel(5)];
}

/** The colour of `HEAT` at `t`, from 0 to 1. */
export function heat(t: number): Hex {
  const channels = sample(Math.min(1, Math.max(0, t)));
  return `#${channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

/** `HEAT` as an inline 1D LUT for `color_grade`. */
export function heatLut(samples = 48): string {
  const rows: string[] = [];
  for (let i = 0; i < samples; i += 1) {
    rows.push(
      sample(i / (samples - 1))
        .map((value) => (value / 255).toFixed(3))
        .join(","),
    );
  }
  return `rgb1d:${rows.join("; ")}`;
}
