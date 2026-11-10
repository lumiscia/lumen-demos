import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { CX, CY, INK, ORANGE, PINK, RED, YELLOW } from "../palette.js";

const RAMP = [YELLOW, ORANGE, RED, PINK];

/** A waveform driven by seeded noise. */
export const wave: Shot = (g, t) => {
  const [n, pitch, bw] = [44, 42, 24];
  const x0 = CX - ((n - 1) * pitch) / 2;
  const bars = Array.from({ length: n }, (_, i) => {
    const centre = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
    const env = 0.25 + 0.75 * Math.sin((Math.PI * i) / (n - 1)) ** 1.5;
    const height = `min(940, 30 + ${(1700 * env).toFixed(0)} * pow(abs(noise(5, ${(i * 0.13).toFixed(2)} + ${t.L} * 0.055)), 1.2))`;
    return g.shape({
      geometry_kind: "rectangle",
      position: expr(`vec2(${(x0 + i * pitch - bw / 2).toFixed(1)}, ${CY} - ${height} / 2)`),
      width: bw,
      height: expr(height),
      border_radius: bw / 2,
      fill_paint: RAMP[Math.min(3, Math.trunc(centre * 4))]!,
    });
  });
  return g.stack(g.bg(INK), ...bars);
};
