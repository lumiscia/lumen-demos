import { confetti } from "../confetti.js";
import { expr } from "../clock.js";
import type { Shape, Shot } from "../graph.js";
import type { NodeReference } from "@lumiscia/lumen-shared";
import { CX, CY, INK, MINT, ORANGE, PEACH, PINK, YELLOW, type Hex } from "../palette.js";

/** Discs on a ring, spun until they join into one. */
export const spin: Shot = (g, t) => {
  const [r, d] = [330, 130];
  const turn = `${t.L} * 2.2`;
  const geo: Shape = {
    geometry_kind: "ellipse",
    position: [CX - d / 2, CY - r - d / 2],
    width: d,
    height: d,
    anchor: [d / 2, d / 2 + r],
    fill_paint: "#ffffff",
  };
  const ring = g.shape({
    ...geo,
    rotation: expr(turn),
    repeat: { count: 12, rotation_offset: 30 },
  });
  const one = g.shape({ ...geo, rotation: expr(`${turn} + 330`) });
  const arc = (source: NodeReference, fill: Hex, amount: string, lo: number, hi: number) => {
    const blurred = g.fx("radial_blur", g.stack(g.bg("#000000"), source), {
      amount: expr(amount),
      center: [CX, CY],
    });
    return g.crisp(blurred, fill, lo, hi);
  };
  const k = t.ez(0, 36, "in_out_cubic");
  return g.stack(
    g.bg(INK),
    confetti(g, t, 90, 30, [PINK, MINT, PEACH], [8, 12, 16]),
    arc(ring, YELLOW, `2 + 320 * ${k}`, 0.3, 0.36),
    arc(one, ORANGE, `2 + 110 * ${k}`, 0.09, 0.12),
  );
};
