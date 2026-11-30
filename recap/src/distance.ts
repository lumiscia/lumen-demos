import { ease, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { RECAP } from "./data.js";
import {
  countUp,
  grouped,
  groupedExpr,
  rise,
  sizeFor,
  stack,
  topForCap,
  type Layer,
} from "./kit.js";
import { COLUMN, GROTESK, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "./theme.js";

const LINE = 100;
const LEAD_CAP = 200;
const CAP_TOP = 330;

/** "maya, you ran 1,284 km this year." with the number counting up across the frame. */
export function distance(t0: number): Layer {
  const { name, km } = RECAP;
  const size = sizeFor(grouped(km), NUMERAL, 1760, 640);
  const shown = countUp(km, t0 + 16, 46);
  const drift = tween(0, -24, t0 + 16, 90, ease.outSine);
  const line = {
    font_family: GROTESK.family,
    font_weight: 700,
    font_size: LINE,
    letter_spacing: -3.5,
    max_lines: 1,
    fit: "shrink",
  } as const;
  return stack(
    n.text({
      ...line,
      content: `${name}, you ran`,
      color: PAPER,
      max_width: COLUMN,
      position: vec2(MARGIN, topForCap(GROTESK, LINE, LEAD_CAP)),
      ...rise(t0, 60),
    }),
    n.text({
      content: groupedExpr(shown),
      font_family: NUMERAL.family,
      font_size: size,
      color: PAPER,
      render_mode: "msdf",
      position: vec2(MARGIN - 10, drift.add(topForCap(NUMERAL, size, CAP_TOP))),
      ...rise(t0 + 4, size.mul(0.35), 2, 24),
    }),
    n.text({
      ...line,
      content: [
        { text: "km", color: SIGNAL },
        { text: " this year.", color: PAPER },
      ],
      alignment_horizontal: "right",
      max_width: 900,
      position: vec2(
        W - MARGIN - 900,
        drift
          .mul(0.5)
          .add(size.mul(NUMERAL.cap).add(CAP_TOP + 50 - (GROTESK.baseline - GROTESK.cap) * LINE)),
      ),
      ...rise(t0 + 10, 60),
    }),
  );
}
