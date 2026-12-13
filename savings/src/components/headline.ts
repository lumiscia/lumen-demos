import { expressions as e, nodes as n, type Expr, type Vec2 } from "@lumiscia/lumen-shared";

import { YEAR_FIRST, YEAR_LAST } from "../beats.js";
import { COPY, PLAN } from "../data.js";
import type { Raster } from "../lib/draw.js";
import { INK, MARGIN, SERIF } from "../theme.js";
import { leave, rise } from "./motion.js";

const SIZE = 128;

/** Frames per year while the counter runs. */
const STEP = (YEAR_LAST - YEAR_FIRST) / (PLAN.years - 1);
const year = e.max(1, e.min(PLAN.years, e.floor(e.frame.sub(YEAR_FIRST).div(STEP)).add(1)));

/** The year's number kicks up a touch each time it ticks over. */
function tick(): Expr<Vec2> {
  const since = e.mod(e.frame.sub(YEAR_FIRST), STEP);
  const kick = e.max(0, since.div(-6).add(1));
  const live = e.frame.gte(YEAR_FIRST + STEP).and(e.frame.lt(YEAR_LAST + 6));
  const size = e.when(live.and(e.word.eq(1)), kick.mul(kick).mul(0.16).add(1), 1);
  return e.vec2(size, size);
}

const line = {
  font_family: SERIF,
  font_size: SIZE,
  letter_spacing: -2,
  color: INK,
  alignment_vertical: "baseline",
} as const;

/** "$5 a day," throughout, and the years counting up under it while the tree grows. */
export function headline(): Raster[] {
  return [
    n.text({ ...line, content: COPY.habit, position: [MARGIN, 355] }),
    n.text({
      ...line,
      content: e.concat("for ", e.format(year), e.when(year.gte(2), " years.", " year.")),
      font_style: "italic",
      position: [MARGIN, 499],
      glyph_scale: tick(),
      opacity: leave(),
      ...rise(YEAR_FIRST - 4),
    }),
  ];
}
