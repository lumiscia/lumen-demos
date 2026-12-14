import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { TOTAL_AT } from "../beats.js";
import { COPY } from "../data.js";
import type { Drawing, Raster } from "../lib/draw.js";
import { FAINT_INK, GOLD, INK, MARGIN, SANS, SERIF } from "../theme.js";
import { leave, rise } from "./motion.js";

const BASELINE = 755;

const amount = n.text({
  content: COPY.total,
  font_family: SERIF,
  font_size: 176,
  font_weight: 500,
  letter_spacing: -4,
  color: INK,
  alignment_vertical: "baseline",
  position: [MARGIN - 6, BASELINE],
  opacity: leave(2),
  ...rise(TOTAL_AT, 60, 1.4, 20),
});

/** A gold highlighter swipe along the total's baseline, as long as the total is wide. */
export function marker(): Drawing {
  const width = e.text_width(amount);
  return n.stroke_2d({
    geometry: n.path_2d({
      data: e.concat("M 0 0 Q ", e.format(width.mul(0.5)), " -9 ", e.format(width), " 3"),
      position: [MARGIN, BASELINE + 3.5],
    }),
    paint: GOLD,
    width: 34,
    trim_end: e.tween(0, 1, TOTAL_AT + 8, 16, "in_out_cubic"),
    opacity: leave(2),
  });
}

/** The compounded total rising in over its marker, and the footnote under it. */
export function total(): Raster[] {
  return [
    amount,
    n.text({
      content: COPY.footnote,
      font_family: SANS,
      font_size: 26,
      color: FAINT_INK,
      alignment_vertical: "baseline",
      position: [MARGIN + 4, 871],
      opacity: leave(4),
      ...rise(TOTAL_AT + 14, 12, 0.3, 14),
    }),
  ];
}
