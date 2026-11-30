import {
  defineComposition,
  frame,
  nodes as n,
  outBack,
  progress,
  vec2,
  type HexColor,
} from "@lumiscia/lumen-sdk";
import { group, outline, render, shadowed, stroke } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CY, GREEN, INK, ORANGE, PAPER, PINK, RED, W, YELLOW } from "../theme.js";

interface Row {
  /** Rows out from the centre line, negative above it. */
  readonly row: number;
  readonly dash: readonly number[];
  /** Pixels a frame the dashes march. */
  readonly speed: number;
  readonly color: HexColor;
  readonly width: number;
}

const ROWS: readonly Row[] = [
  { row: -3, dash: [0, 86], speed: 5, color: GREEN, width: 40 },
  { row: -2, dash: [230, 104], speed: -9, color: ORANGE, width: 54 },
  { row: -1, dash: [64, 92], speed: 14, color: PINK, width: 36 },
  { row: 1, dash: [0, 104, 170, 104], speed: 8, color: RED, width: 46 },
  { row: 2, dash: [34, 84], speed: -16, color: INK, width: 30 },
  { row: 3, dash: [660, 128], speed: 6, color: YELLOW, width: 58 },
  { row: 0, dash: [430, 112, 0, 112], speed: -11, color: INK, width: 44 },
];
const SPACING = 138;

/** The line splits into rows of marching dashes. */
export const dashes = defineComposition({
  name: "dashes",
  build: () => {
    const rows = ROWS.map(({ row, dash, speed, color, width }) => {
      const at = Math.abs(row) * 1.5 - 2;
      const line = outline(`M -400 0 L ${W + 400} 0`, {
        position: vec2(
          0,
          outBack(progress(at, at + 22))
            .mul(row * SPACING)
            .add(CY),
        ),
      });
      return stroke(
        line,
        color,
        outBack(progress(at, at + 18))
          .mul(0.8)
          .add(0.2)
          .mul(width),
        {
          dash,
          dash_offset: frame.mul(speed).add(row * 37),
        },
      );
    });
    const drawn = render(shadowed(group(...rows), { dx: 5, dy: 8, radius: 9, opacity: 0.22 }));
    return stack(bg(PAPER), n.motion_blur({ samples: 12, source: drawn }));
  },
});
