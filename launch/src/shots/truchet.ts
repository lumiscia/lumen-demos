import {
  defineComposition,
  floor,
  fract,
  frame,
  outBack,
  random,
  type Expr,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, path, stack } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import { seeded } from "../lib/random.js";
import { GREEN, INK, ORANGE, PAPER, PINK, RED, YELLOW, type Hex } from "../theme.js";

const CELL = 120;
const [COLS, ROWS] = [16, 9];
const TILE = `M 0 0 L ${CELL} 0 A ${CELL} ${CELL} 0 0 1 0 ${CELL} Z`;
const PALETTE: readonly Hex[] = [
  ...Array<Hex>(10).fill(INK),
  ...Array<Hex>(3).fill(GREEN),
  ...Array<Hex>(3).fill(PINK),
  ...Array<Hex>(2).fill(YELLOW),
  ...Array<Hex>(2).fill(ORANGE),
  ...Array<Hex>(2).fill(RED),
];

/** The quarter turn tile `i` rests at during swing `swing`, seeded so every tile differs. */
const rest = (i: number, swing: Expr<number>) =>
  floor(random(7, swing.mul(COLS * ROWS).add(i)).mul(4)).mul(90);

/** Quarter-circle tiles swung round by a diagonal wave. */
export const truchet = defineComposition({
  name: "truchet",
  build: () => {
    const rnd = seeded(5);
    const tiles = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const clock = frame
          .add(70)
          .sub(fixed((c + r) * 1.9, 1))
          .div(14);
        const a = rest(i, floor(clock));
        const b = rest(i, floor(clock).add(1));
        tiles.push(
          path(TILE, {
            fill: rnd.choice(PALETTE),
            position: [c * CELL, r * CELL],
            anchor: [CELL / 2, CELL / 2],
            rotation: b
              .sub(a)
              .mul(outBack(fract(clock).mul(2.6).clamp(0, 1)))
              .add(a),
          }),
        );
      }
    }
    return stack(bg(PAPER), shadow(stack(...tiles), { dx: 4, dy: 6, radius: 7, opacity: 0.25 }));
  },
});
