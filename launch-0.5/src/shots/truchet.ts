import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { GREEN, INK, ORANGE, PAPER, PINK, RED, YELLOW, type Hex } from "../palette.js";
import { Random } from "../random.js";

const PALETTE: readonly Hex[] = [
  ...Array<Hex>(10).fill(INK),
  ...Array<Hex>(3).fill(GREEN),
  ...Array<Hex>(3).fill(PINK),
  ...Array<Hex>(2).fill(YELLOW),
  ...Array<Hex>(2).fill(ORANGE),
  ...Array<Hex>(2).fill(RED),
];

/** Quarter-circle tiles swung round by a diagonal wave. */
export const truchet: Shot = (g, t) => {
  const cell = 120;
  const rnd = new Random(5);
  const tiles = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 16; c++) {
      const i = r * 16 + c;
      const clock = `((${t.L} + 70 - ${((c + r) * 1.9).toFixed(1)}) / 14)`;
      const a = `90 * floor(4 * random(7, ${i} + 144 * floor(${clock})))`;
      const b = `90 * floor(4 * random(7, ${i} + 144 * (floor(${clock}) + 1)))`;
      const rotation = `${a} + (${b} - ${a}) * ease('out_back', clamp(fract(${clock}) * 2.6, 0, 1))`;
      tiles.push(
        g.path(`M 0 0 L ${cell} 0 A ${cell} ${cell} 0 0 1 0 ${cell} Z`, {
          fill: rnd.choice(PALETTE),
          position: [c * cell, r * cell],
          anchor: [cell / 2, cell / 2],
          rotation: expr(rotation),
        }),
      );
    }
  }
  return g.stack(
    g.bg(PAPER),
    g.shadow(g.stack(...tiles), { dx: 4, dy: 6, radius: 7, opacity: 0.25 }),
  );
};
