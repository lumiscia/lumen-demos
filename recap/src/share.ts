import { ease, min, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { RECAP } from "./data.js";
import { distance } from "./distance.js";
import { enter, grouped, rise, sizeFor, stack, topForCap, type Layer } from "./kit.js";
import { EXIT_AT, GROTESK, INK, LOOP_AT, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "./theme.js";

const CARD = { x: MARGIN, y: 170, w: W - MARGIN * 2, h: 830 } as const;
const PAD = 72;
const STATS_Y = CARD.y + 330;
const LABEL = 76;

/** The card's three stats side by side under a rule, at one numeral size. */
function stats(t0: number): Layer {
  const { km, longestStreak, fastest5k } = RECAP;
  const items = [
    [grouped(km), "km"],
    [String(longestStreak), "day streak"],
    [fastest5k, "fastest 5k"],
  ] as const;
  const inner = CARD.w - PAD * 2;
  const gutter = 60;
  const width = (inner - gutter * (items.length - 1)) / items.length;
  const sizes = items.map(([value]) => sizeFor(value, NUMERAL, width, 330));
  const size = min(sizes[0]!, sizes[1]!, ...sizes.slice(2));
  const capTop = STATS_Y + 50;
  return stack(
    n.shape({
      position: [CARD.x + PAD, STATS_Y],
      width: enter(t0 + 6, 22, ease.outQuart).mul(inner),
      height: 3,
      fill_paint: INK,
    }),
    ...items.flatMap(([value, label], i) => {
      const x = CARD.x + PAD + i * (width + gutter);
      const at = t0 + 10 + i * 3;
      return [
        n.text({
          content: value,
          font_family: NUMERAL.family,
          font_size: size,
          color: INK,
          position: vec2(x - 4, topForCap(NUMERAL, size, capTop)),
          ...rise(at, 110, 1, 16),
        }),
        n.text({
          content: label,
          font_family: GROTESK.family,
          font_weight: 700,
          font_size: LABEL,
          letter_spacing: -2.5,
          color: INK,
          max_width: width,
          max_lines: 1,
          fit: "shrink",
          position: vec2(x, size.mul(NUMERAL.cap).add(capTop + 36)),
          ...rise(at + 3, 40, 0.8, 16),
        }),
      ];
    }),
  );
}

/** The shareable card: whose year it is and the three stats. */
function card(t0: number): Layer {
  const { name, year } = RECAP;
  return stack(
    n.shape({
      position: [CARD.x, CARD.y],
      width: CARD.w,
      height: CARD.h,
      border_radius: 40,
      fill_paint: SIGNAL,
    }),
    n.text({
      content: [
        { text: `${name}'s ${year} `, color: INK },
        { text: "on stride", color: PAPER },
      ],
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 128,
      letter_spacing: -5.5,
      max_width: CARD.w - PAD * 2,
      max_lines: 1,
      fit: "shrink",
      position: vec2(CARD.x + PAD - 4, topForCap(GROTESK, 128, CARD.y + 110)),
      ...rise(t0 + 6, 60, 1),
    }),
    stats(t0),
  );
}

/**
 * "maya's 2026 on stride": the card rises with its sheet and is sent off the top, leaving the
 * first beat coming back in underneath for the loop.
 */
export function share(t0: number): Layer {
  const lift = tween(200, 0, t0, 30, ease.outExpo).add(tween(0, -1250, EXIT_AT, 22, ease.inBack));
  const turn = tween(0, -4, EXIT_AT, 22, ease.inCubic);
  return stack(
    distance(LOOP_AT),
    n.transform({ translate_y: lift, rotate: turn, source: card(t0) }),
  );
}
