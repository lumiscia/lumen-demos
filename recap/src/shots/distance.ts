import { expressions as e } from "@lumiscia/lumen-shared";

import { stack, type Raster } from "../components/draw.js";
import { countUp, rise } from "../components/motion.js";
import { baseline, numeral, sizeToWidth, words } from "../components/type.js";
import { RECAP } from "../data.js";
import { grouped, groupedCount } from "../lib/format.js";
import { COLUMN, GROTESK, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "../theme.js";

const LINE = 100;
const LEAD_CAP = 200;
const CAP_TOP = 330;
/** From the numeral's baseline down to the capitals of the line under it. */
const GAP = 50;

const line = {
  font_weight: 700,
  font_size: LINE,
  letter_spacing: -3.5,
  max_lines: 1,
  fit: "shrink",
} as const;

/** "maya, you ran 1,284 km this year.", the number counting up across the frame. */
export function distance(t0: number): Raster {
  const { name, km } = RECAP;
  const size = sizeToWidth(grouped(km), NUMERAL, 1760, 640);
  const settled = baseline(NUMERAL, size, CAP_TOP);
  const drift = e.tween(0, -24, t0 + 16, 90, "out_sine");
  return stack(
    words({
      ...line,
      content: `${name}, you ran`,
      color: PAPER,
      max_width: COLUMN,
      position: [MARGIN, baseline(GROTESK, LINE, LEAD_CAP)],
      ...rise(t0, { by: 60 }),
    }),
    numeral({
      content: groupedCount(countUp(km, t0 + 16, 46)),
      font_size: size,
      color: PAPER,
      position: e.vec2(MARGIN - 10, drift.add(settled)),
      ...rise(t0 + 4, { by: size.mul(0.35), stagger: 2, frames: 24 }),
    }),
    words({
      ...line,
      content: [
        { text: "km", color: SIGNAL },
        { text: " this year.", color: PAPER },
      ],
      alignment_horizontal: "right",
      max_width: 900,
      position: e.vec2(W - MARGIN, baseline(GROTESK, LINE, drift.mul(0.5).add(settled).add(GAP))),
      ...rise(t0 + 10, { by: 60 }),
    }),
  );
}
