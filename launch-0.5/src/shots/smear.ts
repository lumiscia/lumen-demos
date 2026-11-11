import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { CX, CY, FOREST, MINT, ORANGE, type Hex } from "../palette.js";

/** Discs smeared along a turning line until they link into chains. */
export const smear: Shot = (g, t) => {
  const [pitch, d] = [300, 150];
  const cells: (readonly [number, number])[] = [];
  for (let r = -2; r < 3; r++) for (let c = -4; c < 5; c++) cells.push([c, r]);
  const distance = expr(`20 + 520 * ${t.ez(0, 30, "in_out_cubic")}`);
  const angle = expr(`${t.L} * 3.2 - 20`);
  const smeared = (which: readonly (readonly [number, number])[], fill: Hex) => {
    const discs = which.map(([c, r]) => g.disc(CX + c * pitch, CY + r * pitch, d, "#ffffff"));
    const blurred = g.fx("directional_blur", g.stack(g.bg("#000000"), ...discs), {
      distance,
      angle,
    });
    return g.crisp(blurred, fill, 0.2, 0.25);
  };
  const chains = g.stack(smeared(cells, FOREST), smeared([[0, 0]], ORANGE));
  return g.stack(g.bg(MINT), g.shadow(chains, { dx: 6, dy: 9, radius: 10, opacity: 0.25 }));
};
