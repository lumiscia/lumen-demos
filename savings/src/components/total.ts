import { concat, ease, format, nodes as n, textWidth, tween } from "@lumiscia/lumen-sdk";

import { TOTAL_AT } from "../beats.js";
import { COPY } from "../data.js";
import type { Drawing, Raster } from "../lib/draw.js";
import { FAINT_INK, GOLD, INK, MARGIN, SANS, SERIF } from "../theme.js";
import { leave, rise } from "./motion.js";

const SIZE = 176;
const BASELINE = 755;

/** A gold highlighter swipe along the total's baseline, as long as the total is wide. */
export function marker(): Drawing {
  const width = textWidth(COPY.total, SIZE, 0, SERIF);
  return n.stroke_2d({
    geometry: n.path_2d({
      data: concat("M 0 0 Q ", format(width.mul(0.5)), " -9 ", format(width), " 3"),
      position: [MARGIN, BASELINE + 3.5],
    }),
    paint: GOLD,
    width: 34,
    trim_end: tween(0, 1, TOTAL_AT + 8, 16, ease.inOutCubic),
    opacity: leave(2),
  });
}

/** The compounded total rising in over its marker, and the footnote under it. */
export function total(): Raster[] {
  return [
    n.text({
      content: COPY.total,
      font_family: SERIF,
      font_size: SIZE,
      font_weight: 500,
      letter_spacing: -4,
      color: INK,
      alignment_vertical: "baseline",
      position: [MARGIN - 6, BASELINE],
      opacity: leave(2),
      ...rise(TOTAL_AT, 60, 1.4, 20),
    }),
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
