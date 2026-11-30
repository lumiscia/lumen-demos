import { ease, nodes as n, tween, type TextSpan } from "@lumiscia/lumen-shared";

import { price, stats, type Listing } from "./data.js";
import { enter, leave, settle, stack } from "./motion.js";
import { CUE, H, MARGIN, MUTED, RULE, SANS, SERIF, SOFT, W, WHITE, type Layer } from "./theme.js";

const INNER = W - MARGIN * 2;
const PRICE_W = 620;
const ADDRESS_W = INNER - PRICE_W - 80;
const DETAILS_W = PRICE_W + 160;

const TAG_Y = 744;
const TITLE_Y = 772;
const TITLE_SIZE = 112;
/** The titles sit on this line, so a title that shrinks to fit keeps its baseline. */
const TITLE_BOTTOM = TITLE_Y + TITLE_SIZE * 1.2;
const RULE_Y = 930;
const DETAIL_Y = 956;

/** The shade along the bottom that keeps white type legible on bright rooms. */
export function shade(): Layer {
  const top = H * 0.42;
  return n.shape({
    geometry_kind: "rectangle",
    position: [0, top],
    width: W,
    height: H - top,
    fill_paint: {
      type: "linear",
      start: [0.5, 0],
      end: [0.5, 1],
      stops: [
        [0, "#00000000"],
        [0.4, "#00000059"],
        [1, "#000000C2"],
      ],
    },
  });
}

/** A small spaced-capitals label, such as the listing status. */
function label(text: string, at: number, x: number, width: number, align: "left" | "right"): Layer {
  return n.text({
    content: text,
    font_family: SANS,
    font_weight: 600,
    font_size: 21,
    letter_spacing: 4.5,
    text_transform: "uppercase",
    color: SOFT,
    max_width: width,
    alignment_horizontal: align,
    position: [x, TAG_Y],
    opacity: enter(at, 20),
  });
}

/** Status, address and city on the left; asking price and the home's size on the right. */
export function lowerThird(row: Listing): Layer {
  const priceX = W - MARGIN - PRICE_W;
  const details: TextSpan[] = stats(row).flatMap((stat, i) =>
    i === 0 ? [{ text: stat }] : [{ text: "   ·   ", color: MUTED }, { text: stat }],
  );
  const block = stack(
    label(row.status, CUE.tag, MARGIN, ADDRESS_W, "left"),
    n.text({
      content: row.address,
      font_family: SERIF,
      font_size: TITLE_SIZE,
      letter_spacing: -0.5,
      color: WHITE,
      max_width: ADDRESS_W,
      max_lines: 1,
      alignment_vertical: "bottom",
      fit: "shrink",
      position: [MARGIN - 4, TITLE_BOTTOM],
      ...settle(CUE.address),
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: [MARGIN, RULE_Y],
      width: tween(0, INNER, CUE.rule, 46, ease.inOutCubic),
      height: 1.5,
      fill_paint: RULE,
    }),
    n.text({
      content: row.city,
      font_family: SANS,
      font_size: 32,
      letter_spacing: 0.3,
      color: SOFT,
      max_width: INNER - DETAILS_W - 60,
      max_lines: 1,
      fit: "shrink",
      position: [MARGIN, DETAIL_Y],
      ...settle(CUE.city, 12, 0.5),
    }),
    label("Offered at", CUE.price, priceX, PRICE_W, "right"),
    n.text({
      content: price(row),
      font_family: SERIF,
      font_size: TITLE_SIZE,
      color: WHITE,
      max_width: PRICE_W,
      max_lines: 1,
      alignment_vertical: "bottom",
      fit: "shrink",
      alignment_horizontal: "right",
      position: [priceX + 4, TITLE_BOTTOM],
      ...settle(CUE.price, 26, 1.4),
    }),
    n.text({
      content: details,
      font_family: SANS,
      font_size: 32,
      letter_spacing: 0.3,
      color: SOFT,
      max_width: DETAILS_W,
      max_lines: 1,
      fit: "shrink",
      alignment_horizontal: "right",
      position: [W - MARGIN - DETAILS_W, DETAIL_Y],
      ...settle(CUE.stats, 12, 0.5),
    }),
  );
  return leave(block, CUE.listingOut);
}
