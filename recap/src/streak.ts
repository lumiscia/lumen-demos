import { ease, floor, format, mod, nodes as n, tween, vec2, when } from "@lumiscia/lumen-shared";

import { RECAP } from "./data.js";
import { countUp, enter, rise, sizeFor, stack, topForCap, widthOf, type Layer } from "./kit.js";
import { fade, GROTESK, INK, MARGIN, NUMERAL, PAPER, W } from "./theme.js";

const CAP_TOP = 190;
/** The right-hand column the line, marks and runs share. */
const RX = 1130;
const RW = W - MARGIN - RX;
const MARKS_Y = 380;
const MARKS_H = 170;
/** Most marks in a row before the streak wraps onto another. */
const ROW = 21;

/** One mark per day of the streak, filling one by one, the newest in paper. */
function marks(t0: number, filled: ReturnType<typeof countUp>): Layer {
  const days = RECAP.longestStreak;
  const rows = Math.ceil(days / ROW);
  const columns = Math.ceil(days / rows);
  const pitch = RW / columns;
  const width = Math.max(4, pitch * 0.58);
  const rowGap = 14;
  const height = (MARKS_H - rowGap * (rows - 1)) / rows;
  const grid = { columns, position_offset: [pitch, 0], row_offset: [0, height + rowGap] } as const;
  const last = filled.sub(1);
  return stack(
    n.shape({
      position: [RX, MARKS_Y],
      width,
      height,
      fill_paint: fade(INK, 0.16),
      opacity: enter(t0 + 6, 14),
      repeat: { count: days, ...grid },
    }),
    n.shape({
      position: [RX, MARKS_Y],
      width,
      height,
      fill_paint: INK,
      repeat: { count: filled, ...grid },
    }),
    n.shape({
      position: vec2(
        mod(last, columns).mul(pitch).add(RX),
        floor(last.div(columns))
          .mul(height + rowGap)
          .add(MARKS_Y),
      ),
      width,
      height,
      fill_paint: PAPER,
      opacity: when(filled.gte(1).and(filled.lt(days)), 1, 0),
    }),
  );
}

/** The runs total under a rule, its word following the count. */
function runs(t0: number): Layer {
  const total = RECAP.runs;
  const size = sizeFor(String(total), NUMERAL, 400, 300);
  const capTop = 690;
  const at = t0 + 22;
  const shown = countUp(total, at, 34);
  return stack(
    n.shape({
      position: [RX, 630],
      width: enter(t0 + 16, 24, ease.outQuart).mul(RW),
      height: 3,
      fill_paint: INK,
    }),
    n.text({
      content: format(shown),
      font_family: NUMERAL.family,
      font_size: size,
      color: INK,
      position: vec2(RX - 4, topForCap(NUMERAL, size, capTop)),
      ...rise(at, 120, 2),
    }),
    n.text({
      content: "runs",
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 100,
      letter_spacing: -3.5,
      color: INK,
      position: vec2(
        widthOf(format(shown), NUMERAL, size).add(RX + 30),
        size.mul(NUMERAL.cap).add(capTop - 100 * GROTESK.baseline),
      ),
      ...rise(at + 6, 50),
    }),
  );
}

/** "41-day streak": a full-height count beside a grid of day marks filling one by one. */
export function streak(t0: number): Layer {
  const days = RECAP.longestStreak;
  const size = sizeFor(String(days), NUMERAL, RX - MARGIN - 40, 1000);
  const filled = countUp(days, t0 + 12, 40, ease.inOutSine);
  const drift = tween(0, -24, t0 + 12, 70, ease.outSine);
  const dash = widthOf("-", GROTESK, 112);
  return stack(
    n.text({
      content: format(filled),
      font_family: NUMERAL.family,
      font_size: size,
      color: INK,
      render_mode: "msdf",
      position: vec2(MARGIN - 20, drift.add(topForCap(NUMERAL, size, CAP_TOP))),
    }),
    n.text({
      content: "-day streak",
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 112,
      letter_spacing: -4,
      color: INK,
      max_width: RW + 60,
      max_lines: 1,
      fit: "shrink",
      position: vec2(dash.mul(-1).add(RX - 4), topForCap(GROTESK, 112, 200)),
      ...rise(t0 + 16, 60),
    }),
    marks(t0, filled),
    runs(t0),
  );
}
