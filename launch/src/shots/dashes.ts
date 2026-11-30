import {
  defineComposition,
  frame,
  nodes as n,
  outBack,
  progress,
  vec2,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, path, stack } from "../components/layers.js";
import { CY, GREEN, INK, ORANGE, PAPER, PINK, RED, W, YELLOW, type Hex } from "../theme.js";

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
export const dashes = defineComposition({
  name: "dashes",
  build: () => {
    const rows = ROWS.map(([k, dash, v, color, width]) => {
      const a = Math.abs(k) * 1.5 - 2;
      return path(`M -400 0 L ${W + 400} 0`, {
        stroke: color,
        width: outBack(progress(a, a + 18))
          .mul(0.8)
          .add(0.2)
          .mul(width),
        position: vec2(
          0,
          outBack(progress(a, a + 22))
            .mul(k * 138)
            .add(CY),
        ),
        stroke_dash: dash,
        stroke_dash_offset: frame.mul(v).add(k * 37),
      });
    });
    const blurred = n.motion_blur({ samples: 12, source: stack(...rows) });
    return stack(bg(PAPER), shadow(blurred, { dx: 5, dy: 8, radius: 9, opacity: 0.22 }));
  },
});
