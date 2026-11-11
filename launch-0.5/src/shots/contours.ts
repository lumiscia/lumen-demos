import { expr } from "../clock.js";
import { blobD } from "../geometry.js";
import type { Shot } from "../graph.js";
import { CX, CY, PAPER, PEACH, PINK, RED, YELLOW } from "../palette.js";

const SEEDS = `${blobD(-400, 130, 150, 4)} ${blobD(440, -170, 105, 9)}`;
const CYCLE = [RED, PINK, PEACH, PAPER];

/** Paper terraces flowing outward from two seeds and merging, drawn with path offset. */
export const contours: Shot = (g, t) => {
  const [pitch, layers] = [56, 25];
  const phase = `4 * fract(${t.L} / 68)`;
  const terraces = [];
  for (let k = layers - 5; k > -5; k--) {
    const offset = `(${k} + ${phase}) * ${pitch}`;
    const fill = CYCLE[((k % 4) + 4) % 4]!;
    terraces.push(
      g.shadow(g.path(SEEDS, { fill, position: [CX, CY], offset: expr(offset) }), {
        dx: 4,
        dy: 7,
        radius: 9,
        opacity: 0.28,
      }),
    );
  }
  const seeds = g.shadow(g.path(SEEDS, { fill: YELLOW, position: [CX, CY] }), {
    dx: 4,
    dy: 7,
    radius: 9,
    opacity: 0.3,
  });
  return g.stack(g.bg(RED), ...terraces, seeds);
};
