import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { CX, CY, INK, PAPER, W } from "../palette.js";

/** A dot that lands, breathes, and stretches into a line. */
export const open: Shot = (g, t) => {
  const d = 28;
  const pop = `spring(max(0, (${t.L} - 10) / 60), 180, 13)`;
  const breathe = `(1 + 0.1 * sin(${t.L} * 0.11))`;
  const k = t.ez(58, 90, "in_out_expo");
  const w = `max(0.01, ${d} * ${pop} * ${breathe} + ${W + 400} * ${k})`;
  const h = `max(0.01, ${d} * ${pop} * ${breathe} * (1 - 0.55 * ${k}))`;
  const line = g.shape({
    geometry_kind: "rectangle",
    position: expr(`vec2(${CX} - ${w} / 2, ${CY} - ${h} / 2)`),
    width: expr(w),
    height: expr(h),
    border_radius: expr(`${h} / 2`),
    fill_paint: INK,
  });
  const blurred = g.fx("motion_blur", line, { samples: 12 });
  return g.stack(g.bg(PAPER), g.shadow(blurred, { dx: 4, dy: 6, radius: 7, opacity: 0.25 }));
};
