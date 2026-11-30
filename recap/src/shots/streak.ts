import {
  ease,
  floor,
  format,
  hex,
  instance,
  mod,
  nodes as n,
  tween,
  vec2,
  when,
  type Expr,
} from "@lumiscia/lumen-sdk";

import { fill, rect, render, stack, type Drawing, type Raster } from "../components/draw.js";
import { countUp, enter, rise } from "../components/motion.js";
import { baseline, numeral, sizeToWidth, widthOf, words } from "../components/type.js";
import { RECAP } from "../data.js";
import { GROTESK, INK, MARGIN, NUMERAL, PAPER, W } from "../theme.js";

/** The right-hand column the line, marks and runs share. */
const RX = 1130;
const RW = W - MARGIN - RX;
const MARKS_Y = 380;
const MARKS_H = 170;
const ROW_GAP = 14;
/** Most marks in a row before the streak wraps onto another. */
const ROW = 21;
const RULE_Y = 630;
const RUNS_CAP = 690;

/**
 * One mark per day of the streak, all faint at first, filling one by one up to `filled`, the
 * newest in paper until the streak is complete.
 */
function marks(t0: number, filled: Expr<number>): Drawing {
  const days = RECAP.longestStreak;
  const rows = Math.ceil(days / ROW);
  const columns = Math.ceil(days / rows);
  const pitch = RW / columns;
  const height = (MARKS_H - ROW_GAP * (rows - 1)) / rows;
  const newest = instance.eq(filled.sub(1)).and(filled.lt(days));
  // One white mark, coloured per copy by its tint.
  return n.instance_2d({
    drawing: fill(rect(RX, MARKS_Y, Math.max(4, pitch * 0.58), height), "#FFFFFF"),
    count: days,
    position: vec2(
      mod(instance, columns).mul(pitch),
      floor(instance.div(columns)).mul(height + ROW_GAP),
    ),
    tint: when(newest, hex(PAPER), hex(INK)),
    opacity: when(instance.lt(filled), 1, enter(t0 + 6, 14).mul(0.16)),
  });
}

/** The runs total under a rule, its word following the count. */
function runs(t0: number): Raster[] {
  const total = RECAP.runs;
  const size = sizeToWidth(String(total), NUMERAL, 400, 300);
  const at = t0 + 22;
  const shown = format(countUp(total, at, 34));
  const line = baseline(NUMERAL, size, RUNS_CAP);
  return [
    numeral({
      content: shown,
      font_size: size,
      color: INK,
      position: vec2(RX - 4, line),
      ...rise(at, { by: 120, stagger: 2 }),
    }),
    words({
      content: "runs",
      font_weight: 800,
      font_size: 100,
      letter_spacing: -3.5,
      color: INK,
      position: vec2(widthOf(shown, NUMERAL, size).add(RX + 30), line),
      ...rise(at + 6, { by: 50 }),
    }),
  ];
}

/** "41-day streak": a full-height count beside a grid of day marks filling one by one. */
export function streak(t0: number): Raster {
  const days = RECAP.longestStreak;
  const size = sizeToWidth(String(days), NUMERAL, RX - MARGIN - 40, 1000);
  const filled = countUp(days, t0 + 12, 40, ease.inOutSine);
  const drift = tween(0, -24, t0 + 12, 70, ease.outSine);
  const label = 112;
  const rule = fill(rect(RX, RULE_Y, enter(t0 + 16, 24, ease.outQuart).mul(RW), 3), INK);
  return stack(
    render(marks(t0, filled), rule),
    numeral({
      content: format(filled),
      font_size: size,
      color: INK,
      position: vec2(MARGIN - 20, drift.add(baseline(NUMERAL, size, 190))),
    }),
    // The hyphen hangs into the gutter so "day" lines up with the column.
    words({
      content: "-day streak",
      font_weight: 800,
      font_size: label,
      letter_spacing: -4,
      color: INK,
      max_width: RW + 60,
      max_lines: 1,
      fit: "shrink",
      position: vec2(
        widthOf("-", GROTESK, label)
          .mul(-1)
          .add(RX - 4),
        baseline(GROTESK, label, 200),
      ),
      ...rise(t0 + 16, { by: 60 }),
    }),
    ...runs(t0),
  );
}
