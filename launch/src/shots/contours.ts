import { defineComposition, fract, frame } from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, path, stack } from "../components/layers.js";
import { blobD } from "../lib/geometry.js";
import { CX, CY, PAPER, PEACH, PINK, RED, YELLOW } from "../theme.js";

const SEEDS = `${blobD(-400, 130, 150, 4)} ${blobD(440, -170, 105, 9)}`;
const CYCLE = [RED, PINK, PEACH, PAPER];
const [PITCH, LAYERS] = [56, 25];
const SHADOW = { dx: 4, dy: 7, radius: 9 };

/** Paper terraces flowing outward from two seeds and merging, drawn with path offset. */
export const contours = defineComposition({
  name: "contours",
  build: () => {
    const phase = fract(frame.div(68)).mul(4);
    const terraces = [];
    for (let k = LAYERS - 5; k > -5; k--) {
      const fill = CYCLE[((k % 4) + 4) % 4]!;
      const offset = phase.add(k).mul(PITCH);
      terraces.push(
        shadow(path(SEEDS, { fill, position: [CX, CY], offset }), { ...SHADOW, opacity: 0.28 }),
      );
    }
    const seeds = shadow(path(SEEDS, { fill: YELLOW, position: [CX, CY] }), {
      ...SHADOW,
      opacity: 0.3,
    });
    return stack(bg(RED), ...terraces, seeds);
  },
});
