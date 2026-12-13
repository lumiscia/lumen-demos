import {
  defineComposition,
  expressions as e,
  nodes as n,
  type HexColor,
} from "@lumiscia/lumen-shared";
import { group, outline, render, shadowed, stroke, type Raster } from "../components/draw.js";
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

function scene(): Raster {
  const rows = ROWS.map(({ row, dash, speed, color, width }) => {
    const at = Math.abs(row) * 1.5 - 2;
    const line = outline(`M -400 0 L ${W + 400} 0`, {
      position: e.vec2(0, e.tween(CY, CY + row * SPACING, at, 22, "out_back")),
    });
    return stroke(line, color, e.tween(0.2 * width, width, at, 18, "out_back"), {
      dash,
      dash_offset: e.frame.mul(speed).add(row * 37),
    });
  });
  const drawn = render(shadowed(group(...rows), { dx: 5, dy: 8, radius: 9, opacity: 0.22 }));
  return stack(bg(PAPER), n.motion_blur({ samples: 12, source: drawn }));
}

/** The line splits into rows of marching dashes. */
export const dashes = defineComposition({ name: "dashes", root: scene() });
