import { nodes as n, type HexColor } from "@lumiscia/lumen-shared";

import { group, type Drawing } from "../components/draw.js";
import { HAIRLINE, INK } from "../theme.js";
import { PLOT, y } from "./scale.js";

/** The anomalies with a hairline and a label, besides the zero baseline. */
export const GRID_TICKS = [-0.5, 0.5, 1] as const;

/** A rule across the plot, `thickness` px tall and centred on `anomaly`. */
const rule = (anomaly: number, thickness: number, paint: HexColor): Drawing =>
  n.fill_2d({
    geometry: n.shape_2d({
      position: [PLOT.left, y(anomaly) - thickness / 2],
      width: PLOT.right - PLOT.left,
      height: thickness,
    }),
    paint,
  });

/** Hairlines at the labelled ticks and a firmer zero baseline. */
export function grid(): Drawing {
  return group(...GRID_TICKS.map((tick) => rule(tick, 1, HAIRLINE)), rule(0, 2, INK));
}
