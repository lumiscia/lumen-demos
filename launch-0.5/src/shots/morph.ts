import { expr } from "../clock.js";
import { polarD } from "../geometry.js";
import type { Shot } from "../graph.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, YELLOW } from "../palette.js";

const superellipse = (th: number, n = 5) =>
  0.95 / (Math.abs(Math.cos(th)) ** n + Math.abs(Math.sin(th)) ** n) ** (1 / n);

function star(th: number, points = 8): number {
  const u = ((th + Math.PI / 2) * points) / (2 * Math.PI);
  return 0.62 + 0.5 * Math.abs(2 * (u % 1) - 1);
}

const SHAPES = [
  polarD(() => 1, 330),
  polarD((th) => 0.84 + 0.24 * Math.cos(5 * (th + Math.PI / 2)), 330),
  polarD(superellipse, 330),
  polarD(star, 330),
];

const LAYERS = [
  [165, FOREST],
  [110, PAPER],
  [55, PINK],
  [0, ORANGE],
] as const;

/** Stacked cut-paper layers morphing together. */
export const morph: Shot = (g, t) => {
  const keys = [0, 13, 26, 39, 52].map((at, i) => [at, `'${SHAPES[i % 4]}'`] as const);
  const data = t.kf(keys, "in_out_expo");
  const layers = LAYERS.map(([off, fill], i) => {
    const offset = `${off} * (1 + 0.22 * sin(${t.L} * 0.21 + ${(i * 0.9).toFixed(1)}))`;
    return g.shadow(
      g.path(expr(data), {
        fill,
        position: [CX, CY],
        rotation: expr(`${t.L} * 0.9 + ${i * 4}`),
        offset: expr(offset),
        motion_blur: 180,
      }),
    );
  });
  return g.stack(g.bg(YELLOW), ...layers);
};
