import { ease, moves, nodes as n, tween, vec2, type Num } from "@lumiscia/lumen-sdk";

import { during, fill, rect, render, stack, type Raster } from "../components/draw.js";
import { enter, rise } from "../components/motion.js";
import { baseline, numeral, sizeToWidth, words } from "../components/type.js";
import { RECAP } from "../data.js";
import { grouped } from "../lib/format.js";
import { GROTESK, INK, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "../theme.js";
import { EXIT_AT, FRAMES, LOOP_AT } from "../timing.js";
import { distance } from "./distance.js";

const CARD = { x: MARGIN, y: 170, w: W - MARGIN * 2, h: 830 } as const;
const PAD = 72;
const INNER = CARD.w - PAD * 2;
const RULE_Y = CARD.y + 330;
const GUTTER = 60;
const LABEL = 76;
/** From a stat's baseline down to its label's capitals. */
const LABEL_GAP = 54;

/** The card's three stats side by side under a rule, all at the size the widest fits at. */
function stats(t0: number): Raster[] {
  const { km, longestStreak, fastest5k } = RECAP;
  const items = [
    [grouped(km), "km"],
    [String(longestStreak), "day streak"],
    [fastest5k, "fastest 5k"],
  ] as const;
  const width = (INNER - GUTTER * (items.length - 1)) / items.length;
  const size = items.reduce<Num>(
    (smallest, [value]) => sizeToWidth(value, NUMERAL, width, smallest),
    330,
  );
  const line = baseline(NUMERAL, size, RULE_Y + 50);
  return items.flatMap(([value, label], i) => {
    const x = CARD.x + PAD + i * (width + GUTTER);
    const at = t0 + 10 + i * 3;
    return [
      numeral({
        content: value,
        font_size: size,
        color: INK,
        position: vec2(x - 4, line),
        ...rise(at, { by: 110, stagger: 1, frames: 16 }),
      }),
      words({
        content: label,
        font_weight: 700,
        font_size: LABEL,
        letter_spacing: -2.5,
        color: INK,
        max_width: width,
        max_lines: 1,
        fit: "shrink",
        position: vec2(x, baseline(GROTESK, LABEL, line.add(LABEL_GAP))),
        ...rise(at + 3, { by: 40, stagger: 0.8, frames: 16 }),
      }),
    ];
  });
}

/** The shareable card: whose year it is and the three stats. */
function card(t0: number): Raster {
  const { name, year } = RECAP;
  const rule = rect(CARD.x + PAD, RULE_Y, enter(t0 + 6, 22, ease.outQuart).mul(INNER), 3);
  return stack(
    render(fill(rect(CARD.x, CARD.y, CARD.w, CARD.h, 40), SIGNAL), fill(rule, INK)),
    words({
      content: [
        { text: `${name}'s ${year} `, color: INK },
        { text: "on stride", color: PAPER },
      ],
      font_weight: 800,
      font_size: 128,
      letter_spacing: -5.5,
      max_width: INNER,
      max_lines: 1,
      fit: "shrink",
      position: vec2(CARD.x + PAD - 4, baseline(GROTESK, 128, CARD.y + 110)),
      ...rise(t0 + 6, { by: 60, stagger: 1 }),
    }),
    ...stats(t0),
  );
}

/**
 * "maya's 2026 on stride": the card rises with its sheet, drifts, and is sent off the top,
 * leaving the first beat coming back in underneath for the loop.
 */
export function share(t0: number): Raster {
  const lift = moves(200, [
    { by: -200, start: t0, duration: 30, ease: ease.outExpo },
    { by: -20, start: t0 + 10, duration: EXIT_AT - t0, ease: ease.inOutSine },
    { by: -1250, start: EXIT_AT, duration: 22, ease: ease.inBack },
  ]);
  return stack(
    during(LOOP_AT, FRAMES, distance(LOOP_AT)),
    n.transform({
      translate_y: lift,
      rotate: tween(0, -4, EXIT_AT, 22, ease.inCubic),
      source: card(t0),
    }),
  );
}
