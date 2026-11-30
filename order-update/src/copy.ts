import {
  ease,
  glyph,
  min,
  nodes as n,
  pow,
  random,
  textWidth,
  tween,
  vec2,
  type Num,
} from "@lumiscia/lumen-shared";

import { BOIL, boil, curve, ink, sketch, stack, type Layer } from "./boil.js";
import { ORDER, status } from "./data.js";
import {
  COLUMN,
  ETA_AT,
  INK,
  INK_MID,
  LINE,
  MARGIN,
  MESSAGE_AT,
  OUT_AT,
  SANS,
  SERIF,
  SIDE_W,
  SIDE_X,
} from "./theme.js";

/**
 * Glyphs set down one after another from `start` and lifted away from `outAt`, each nudged a
 * little on the boil so the type sits on the page like the drawings do.
 */
function written(start: number, stagger: number, outAt: number, by = 26) {
  const at = glyph.mul(stagger).add(start);
  const away = tween(0, 1, glyph.mul(0.5).add(outAt), 12, ease.inCubic);
  const jitter = (seed: number) => random(BOIL.add(seed), glyph).sub(0.5).mul(1.4);
  return {
    glyph_opacity: tween(0, 1, at, 5, ease.outCubic).mul(away.mul(-1).add(1)),
    glyph_offset: vec2(
      jitter(3),
      tween(by, 0, at, 16, ease.outBack).sub(away.mul(by)).add(jitter(11)),
    ),
    glyph_rotation: tween(-7, 0, at, 16, ease.outBack),
  };
}

const MESSAGE = 100;
const ETA = 112;
const ETA_Y = 120;

/** Sender line and "jonah, your order is on its way." */
export function message(): Layer {
  const { customer, shop, item } = ORDER;
  return stack(
    n.text({
      content: `${shop}  ·  ${item}`,
      font_family: SANS,
      font_size: 36,
      font_weight: 500,
      color: INK_MID,
      max_width: COLUMN,
      max_lines: 1,
      fit: "shrink",
      position: [MARGIN, 60],
      ...written(MESSAGE_AT, 0.35, OUT_AT + 10, 12),
    }),
    n.text({
      content: [
        { text: `${customer}, your order is ` },
        { text: `${status(ORDER).replaceAll(" ", "\u00A0")}.`, font_style: "italic" },
      ],
      font_family: SERIF,
      font_size: MESSAGE,
      font_weight: 420,
      letter_spacing: -2.5,
      line_height: MESSAGE * 1.04,
      color: INK,
      max_width: COLUMN,
      max_lines: 2,
      fit: "shrink",
      position: [MARGIN - 4, 118],
      ...written(MESSAGE_AT + 6, 0.9, OUT_AT),
    }),
  );
}

/** "arriving" and the window written on, with a loose underline drawn after it. */
export function eta(): Layer {
  const size: Num = min(ETA, pow(textWidth(ORDER.eta, 100, 0, SERIF), -1).mul((SIDE_W - 20) * 100));
  // Measured upright; the italic sets about a tenth narrower.
  const width = textWidth(ORDER.eta, 100, 0, SERIF).mul(size).div(100).mul(0.9);
  const glyphs = [...ORDER.eta].length;
  // Long windows write faster, so they finish in the same time.
  const stagger = Math.min(1.6, 26 / glyphs);
  const underlined = ETA_AT + 10 + glyphs * stagger;
  return stack(
    n.text({
      content: "arriving",
      font_family: SANS,
      font_size: 34,
      font_weight: 500,
      color: INK_MID,
      position: [SIDE_X, ETA_Y - 74],
      ...written(ETA_AT - 6, 0.6, OUT_AT + 8, 12),
    }),
    n.text({
      content: ORDER.eta,
      font_family: SERIF,
      font_style: "italic",
      font_size: size,
      font_weight: 400,
      letter_spacing: -2,
      color: INK,
      // A smaller size keeps the same baseline.
      position: vec2(SIDE_X - 4, size.mul(-0.92).add(ETA_Y + ETA * 0.92)),
      ...written(ETA_AT, stagger, OUT_AT + 4),
    }),
    boil((v) =>
      ink(
        sketch(
          [
            curve(
              [SIDE_X, ETA_Y + 150],
              [SIDE_X + SIDE_W * 0.35, ETA_Y + 142],
              [SIDE_X + SIDE_W * 0.7, ETA_Y + 148],
              [SIDE_X + SIDE_W, ETA_Y + 138],
            ),
          ],
          v,
          120,
        ),
        {
          paint: INK,
          width: LINE - 1,
          trimEnd: tween(0, 1, underlined, 20, ease.inOutSine).mul(min(1, width.div(SIDE_W))),
          trimStart: tween(0, 1, OUT_AT, 16, ease.inCubic).mul(min(1, width.div(SIDE_W))),
        },
      ),
    ),
  );
}
