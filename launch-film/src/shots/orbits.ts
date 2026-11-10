import { expr } from "../clock.js";
import { circleD } from "../geometry.js";
import type { Shot } from "../graph.js";
import { FOREST, MINT, ORANGE, PAPER, PINK, YELLOW } from "../palette.js";

const KINDS = [
  [[0, 70], 30],
  [[150, 80], 22],
  [[0, 46], 16],
  [[46, 70, 0, 70], 22],
] as const;
const COLORS = [MINT, PAPER, YELLOW, PINK];

/** Dotted and dashed rings drawing themselves about a point off the corner. */
export const orbits: Shot = (g, t) => {
  const [cx, cy] = [1420, 1010];
  const rings = [];
  for (let i = 0, r = 150; r < 1760; i++, r += 122) {
    const [dash, width] = KINDS[i % 4]!;
    const v = (5 + 2 * (i % 3)) * (i % 2 ? 1 : -1);
    rings.push(
      g.path(circleD(cx, cy, r), {
        stroke: i === 5 ? ORANGE : COLORS[i % 4]!,
        width,
        stroke_dash: [...dash],
        stroke_dash_offset: expr(`${t.L} * ${v}`),
        trim_end: expr(t.ez(i * 1.3 - 4, i * 1.3 + 22, "out_cubic")),
      }),
    );
  }
  return g.stack(g.bg(FOREST), g.fx("motion_blur", g.stack(...rings), { samples: 6 }));
};
