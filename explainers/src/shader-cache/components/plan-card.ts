import type { HexColor } from "@lumiscia/lumen-shared";
import { ellipse, rect, typeset, type Drawing } from "../../lib/draw.js";
import { fonts, palette } from "../../theme.js";
import { plan, planGroup } from "../lib/layout.js";
import { grouped } from "../lib/motion.js";

interface Mark {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly round: boolean;
  readonly color: HexColor;
}

const mark = (
  x: number,
  y: number,
  width: number,
  height: number,
  round: boolean,
  color: HexColor,
): Mark => ({ x, y, width, height, round, color });

/** Each plan draws different content, but asks for the same two programs. */
const contents: readonly (readonly Mark[])[] = [
  [
    mark(26, 72, 96, 96, true, palette.orange),
    mark(140, 84, 200, 22, false, palette.ink),
    mark(140, 128, 140, 22, false, palette.ink),
  ],
  [
    mark(26, 72, 150, 96, false, palette.blue),
    mark(196, 80, 80, 80, true, palette.ink),
    mark(296, 110, 60, 50, false, palette.orange),
  ],
  [
    mark(26, 92, 64, 64, false, palette.ink),
    mark(108, 72, 64, 64, false, palette.orange),
    mark(190, 104, 64, 64, false, palette.blue),
    mark(272, 84, 72, 72, true, palette.ink),
  ],
];

export function planCard(index: number): Drawing {
  const card = { width: plan.width, height: plan.height, border_radius: 14 };
  return grouped(planGroup(index), [
    rect({ ...card, position: [10, 10] }, { fill: palette.ink }),
    rect(card, { fill: palette.paper, stroke: palette.ink, width: 3 }),
    typeset(
      {
        content: `PLAN ${"ABC"[index]}`,
        font_family: fonts.mono,
        font_size: 24,
        position: [26, 22],
      },
      { fill: palette.ink },
    ),
    ...(contents[index] ?? []).map(({ x, y, width, height, round, color }) =>
      round
        ? ellipse({ position: [x, y], width, height }, { fill: color })
        : rect({ position: [x, y], width, height, border_radius: 6 }, { fill: color }),
    ),
  ]);
}
