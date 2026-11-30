import { defineComposition, frame, inOutCubic, nodes as n, progress } from "@lumiscia/lumen-shared";
import { crisp, shadow } from "../components/effects.js";
import { bg, disc, stack } from "../components/layers.js";
import { CX, CY, FOREST, MINT, ORANGE, type Hex } from "../theme.js";

const [PITCH, D] = [300, 150];
const CELLS: (readonly [number, number])[] = [];
for (let r = -2; r < 3; r++) for (let c = -4; c < 5; c++) CELLS.push([c, r]);

/** Discs smeared along a turning line until they link into chains. */
export const smear = defineComposition({
  name: "smear",
  build: () => {
    const distance = inOutCubic(progress(0, 30)).mul(520).add(20);
    const angle = frame.mul(3.2).sub(20);
    const smeared = (cells: readonly (readonly [number, number])[], fill: Hex) => {
      const discs = cells.map(([c, r]) => disc(CX + c * PITCH, CY + r * PITCH, D, "#ffffff"));
      const blurred = n.directional_blur({
        distance,
        angle,
        source: stack(bg("#000000"), ...discs),
      });
      return crisp(blurred, fill, 0.2, 0.25);
    };
    const chains = stack(smeared(CELLS, FOREST), smeared([[0, 0]], ORANGE));
    return stack(bg(MINT), shadow(chains, { dx: 6, dy: 9, radius: 10, opacity: 0.25 }));
  },
});
