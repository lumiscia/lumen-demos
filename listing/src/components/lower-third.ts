import { expressions as e, type TextSpan } from "@lumiscia/lumen-shared";

import type { Listing } from "../data.js";
import { fill, rect, render, stack, type Raster } from "../lib/draw.js";
import { price, stats } from "../lib/format.js";
import { enter, leave, rise } from "../lib/motion.js";
import { label, sans, serif } from "../lib/type.js";
import { MARGIN, MUTED, RULE, SOFT, W, WHITE } from "../theme.js";
import { CUE } from "../timing.js";

const INNER = W - MARGIN * 2;
const RIGHT = W - MARGIN;
const PRICE_W = 620;
const ADDRESS_W = INNER - PRICE_W - 80;
const STATS_W = PRICE_W + 160;

const TITLE = 112;
const DETAIL = 32;

/** Baselines of the status, the address and price, and the city and stats; and the rule's top. */
const STATUS_Y = 764;
const TITLE_Y = 877;
const RULE_Y = 930;
const DETAIL_Y = 987;

const detail = {
  font_size: DETAIL,
  letter_spacing: 0.3,
  color: SOFT,
  max_lines: 1,
  fit: "shrink",
} as const;
const title = { font_size: TITLE, color: WHITE, max_lines: 1, fit: "shrink" } as const;

/** The stats on one line, with quiet dots between them. */
const statLine = (row: Listing): TextSpan[] =>
  stats(row).flatMap((stat, i) =>
    i === 0 ? [{ text: stat }] : [{ text: "   ·   ", color: MUTED }, { text: stat }],
  );

/**
 * Status, address and city on the left; the asking price and the home's size on the right,
 * over a rule drawn across the frame. Shrunk titles keep their baseline.
 */
export function lowerThird(row: Listing): Raster {
  const ruleWidth = e.tween(0, INNER, CUE.rule, 46, "in_out_cubic");
  const block = stack(
    render(fill(rect(MARGIN, RULE_Y, ruleWidth, 1.5), RULE)),
    label({
      content: row.status,
      max_width: ADDRESS_W,
      position: [MARGIN, STATUS_Y],
      opacity: enter(CUE.status, 20),
    }),
    serif({
      ...title,
      content: row.address,
      letter_spacing: -0.5,
      max_width: ADDRESS_W,
      position: [MARGIN - 4, TITLE_Y],
      ...rise(CUE.address),
    }),
    sans({
      ...detail,
      content: row.city,
      max_width: INNER - STATS_W - 60,
      position: [MARGIN, DETAIL_Y],
      ...rise(CUE.city, { by: 12, stagger: 0.5 }),
    }),
    serif({
      ...title,
      content: price(row),
      alignment_horizontal: "right",
      max_width: PRICE_W,
      position: [RIGHT + 4, TITLE_Y],
      ...rise(CUE.price, { by: 26, stagger: 1.4 }),
    }),
    sans({
      ...detail,
      content: statLine(row),
      alignment_horizontal: "right",
      max_width: STATS_W,
      position: [RIGHT, DETAIL_Y],
      ...rise(CUE.stats, { by: 12, stagger: 0.5 }),
    }),
  );
  return leave(block, CUE.listingOut);
}
