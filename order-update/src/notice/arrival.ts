import { ease, min, nodes as n, textWidth, tween } from "@lumiscia/lumen-sdk";

import { ETA_AT, OUT_AT } from "../beats.js";
import { ink, outline, stack, type Drawing, type Raster } from "../components/draw.js";
import { written } from "../components/written.js";
import { ORDER } from "../data.js";
import { sketch } from "../lib/sketch.js";
import { curve } from "../lib/strokes.js";
import { INK, INK_MID, LINE, SANS, SERIF, SIDE_W, SIDE_X } from "../theme.js";

const SIZE = 112;
const TOP = 120;
const BASELINE = TOP + SIZE * 0.92;
const FIT = SIDE_W - 20;

const GLYPHS = [...ORDER.eta].length;
/** Long windows write faster, so they finish in the same time. */
const STAGGER = Math.min(1.6, 26 / GLYPHS);
const UNDERLINE_AT = ETA_AT + 10 + GLYPHS * STAGGER;

/** "arriving", then the window, shrunk to fit the column and standing on one baseline. */
export function arrival(): Raster {
  return stack(
    n.text({
      content: "arriving",
      font_family: SANS,
      font_size: 34,
      font_weight: 500,
      color: INK_MID,
      position: [SIDE_X, TOP - 74],
      ...written({ start: ETA_AT - 6, stagger: 0.6, outAt: OUT_AT + 8, drop: 12 }),
    }),
    n.text({
      content: ORDER.eta,
      font_family: SERIF,
      font_style: "italic",
      font_size: SIZE,
      font_weight: 400,
      letter_spacing: -2,
      color: INK,
      max_width: FIT,
      max_lines: 1,
      fit: "shrink",
      alignment_vertical: "baseline",
      position: [SIDE_X - 4, BASELINE],
      ...written({ start: ETA_AT, stagger: STAGGER, outAt: OUT_AT + 4 }),
    }),
  );
}

/** A loose underline drawn under the window once it is written, as long as the window is. */
export function arrivalUnderline(variant: number): Drawing {
  // text_width measures the upright face; the italic sets about a tenth narrower.
  const reach = min(textWidth(ORDER.eta, SIZE, 0, SERIF).mul(0.9), FIT).div(SIDE_W);
  return ink(
    outline(
      sketch(
        [
          curve(
            [SIDE_X, TOP + 150],
            [SIDE_X + SIDE_W * 0.35, TOP + 142],
            [SIDE_X + SIDE_W * 0.7, TOP + 148],
            [SIDE_X + SIDE_W, TOP + 138],
          ),
        ],
        variant,
        120,
      ),
    ),
    INK,
    LINE - 1,
    {
      trim_end: tween(0, 1, UNDERLINE_AT, 20, ease.inOutSine).mul(reach),
      trim_start: tween(0, 1, OUT_AT, 16, ease.inCubic).mul(reach),
    },
  );
}
