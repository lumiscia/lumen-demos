import { defineComposition, expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { outline, render, stroke, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { circlePath } from "../lib/paths.js";
import { FOREST, MINT, ORANGE, PAPER, PINK, YELLOW } from "../theme.js";

/** The dash pattern and width of each kind of ring, in turn. */
const KINDS = [
  { dash: [0, 70], width: 30 },
  { dash: [150, 80], width: 22 },
  { dash: [0, 46], width: 16 },
  { dash: [46, 70, 0, 70], width: 22 },
] as const;
const COLORS = [MINT, PAPER, YELLOW, PINK];
/** The rings' centre, off the bottom right. */
const [OX, OY] = [1420, 1010];
const [FIRST, PITCH, LAST] = [150, 122, 1760];

function scene(): Raster {
  const rings = [];
  for (let i = 0, r = FIRST; r < LAST; i++, r += PITCH) {
    const { dash, width } = KINDS[i % KINDS.length]!;
    const speed = (5 + 2 * (i % 3)) * (i % 2 ? 1 : -1);
    rings.push(
      stroke(outline(circlePath(OX, OY, r)), i === 5 ? ORANGE : COLORS[i % COLORS.length]!, width, {
        dash,
        dash_offset: e.frame.mul(speed),
        trim_end: e.tween(0, 1, i * 1.3 - 4, 26, "out_cubic"),
      }),
    );
  }
  return stack(bg(FOREST), n.motion_blur({ samples: 6, source: render(...rings) }));
}

/** Dotted and dashed rings drawing themselves about a point off the corner. */
export const orbits = defineComposition({ name: "orbits", root: scene() });
