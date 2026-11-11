import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { CY, GREEN, INK, ORANGE, PAPER, PINK, RED, W, YELLOW, type Hex } from "../palette.js";

const ROWS: readonly (readonly [
  row: number,
  dash: number[],
  speed: number,
  color: Hex,
  width: number,
])[] = [
  [-3, [0, 86], 5, GREEN, 40],
  [-2, [230, 104], -9, ORANGE, 54],
  [-1, [64, 92], 14, PINK, 36],
  [1, [0, 104, 170, 104], 8, RED, 46],
  [2, [34, 84], -16, INK, 30],
  [3, [660, 128], 6, YELLOW, 58],
  [0, [430, 112, 0, 112], -11, INK, 44],
];

/** The line splits into rows of marching dashes. */
export const dashes: Shot = (g, t) => {
  const rows = ROWS.map(([k, dash, v, color, width]) => {
    const a = Math.abs(k) * 1.5 - 2;
    return g.path(`M -400 0 L ${W + 400} 0`, {
      stroke: color,
      width: expr(`${width} * (0.2 + 0.8 * ${t.ez(a, a + 18, "out_back")})`),
      position: expr(`vec2(0, ${CY} + ${k * 138} * ${t.ez(a, a + 22, "out_back")})`),
      stroke_dash: dash,
      stroke_dash_offset: expr(`${t.L} * ${v} + ${k * 37}`),
    });
  });
  const blurred = g.fx("motion_blur", g.stack(...rows), { samples: 12 });
  return g.stack(g.bg(PAPER), g.shadow(blurred, { dx: 5, dy: 8, radius: 9, opacity: 0.22 }));
};
