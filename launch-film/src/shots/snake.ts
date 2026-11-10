import { confetti } from "../confetti.js";
import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { alpha, GREEN, INK, MINT, ORANGE, PAPER, PEACH, PINK, YELLOW } from "../palette.js";

const WIRE =
  "M -200 900 C 320 900 420 190 860 190 C 1290 190 1330 880 1010 880 C 690 880 770 160 1240 160 C 1650 160 1700 700 2140 560";

/** A stroke sliding along a looping wire, led by a block that follows the path. */
export const snake: Shot = (g, t) => {
  const u = `(0.12 + 0.93 * ${t.p(-4, 46)})`;
  const ghost = g.path(WIRE, { stroke: alpha(PAPER, 0.3), width: 2.5, stroke_dash: [2, 12] });
  const body = g.path(WIRE, {
    stroke: PINK,
    width: 62,
    trim_start: expr(`max(0, ${u} - 0.36)`),
    trim_end: expr(u),
  });
  const head = g.shape({
    geometry_kind: "rectangle",
    position: expr(`path_point('${WIRE}', ${u}) - vec2(54, 54)`),
    width: 108,
    height: 108,
    border_radius: 26,
    anchor: [54, 54],
    rotation: expr(`path_angle('${WIRE}', ${u})`),
    fill_paint: ORANGE,
  });
  return g.stack(
    g.bg(INK),
    confetti(g, t, 40, 46, [YELLOW, MINT, PEACH, GREEN]),
    ghost,
    g.fx("motion_blur", g.stack(body, head), { samples: 8 }),
  );
};
