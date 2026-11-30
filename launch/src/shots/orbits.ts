import { defineComposition, frame, nodes as n, outCubic, progress } from "@lumiscia/lumen-shared";
import { bg, path, stack } from "../components/layers.js";
import { circleD } from "../lib/geometry.js";
import { FOREST, MINT, ORANGE, PAPER, PINK, YELLOW } from "../theme.js";

const KINDS = [
  [[0, 70], 30],
  [[150, 80], 22],
  [[0, 46], 16],
  [[46, 70, 0, 70], 22],
] as const;
const COLORS = [MINT, PAPER, YELLOW, PINK];
const [CX, CY] = [1420, 1010];

/** Dotted and dashed rings drawing themselves about a point off the corner. */
export const orbits = defineComposition({
  name: "orbits",
  build: () => {
    const rings = [];
    for (let i = 0, r = 150; r < 1760; i++, r += 122) {
      const [dash, width] = KINDS[i % 4]!;
      const v = (5 + 2 * (i % 3)) * (i % 2 ? 1 : -1);
      rings.push(
        path(circleD(CX, CY, r), {
          stroke: i === 5 ? ORANGE : COLORS[i % 4]!,
          width,
          stroke_dash: [...dash],
          stroke_dash_offset: frame.mul(v),
          trim_end: outCubic(progress(i * 1.3 - 4, i * 1.3 + 22)),
        }),
      );
    }
    return stack(bg(FOREST), n.motion_blur({ samples: 6, source: stack(...rings) }));
  },
});
