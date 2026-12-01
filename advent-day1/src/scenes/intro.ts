import { ease, hex, nodes as n, tween, vec2, type TextSpan } from "@lumiscia/lumen-sdk";

import { stack, type Raster } from "../lib/draw.js";
import { INPUT } from "../puzzle.js";
import { MONO, MUTED, SANS, TEXT } from "../theme.js";
import { INTRO } from "../timing.js";

const LEFT = 160;
/** How much larger the title is in the intro than once it settles in the corner. */
const BIG = 2.2;

/** The problem, a line at a time, with the words that matter picked out. */
const LINES: readonly (readonly TextSpan[])[] = [
  [
    { text: "the input is a list of " },
    { text: "container ids", color: TEXT },
    { text: ", one per line." },
  ],
  [
    { text: "find the " },
    { text: "three", color: TEXT },
    { text: " that appear " },
    { text: "most often", color: TEXT },
    { text: "," },
  ],
  [{ text: "then " }, { text: "multiply", color: TEXT }, { text: " them together." }],
];

const leaving = tween(1, 0, INTRO.out, 12, ease.inCubic);
const lift = tween(0, -30, INTRO.out, 12, ease.inCubic);

/** "advent of code 2026, day 1": large in the intro, then shrinking into the top left corner. */
function title(): Raster {
  const settle = (from: number, to: number) =>
    tween(from, to, INTRO.out, INTRO.settle, ease.inOutCubic);
  const scale = settle(BIG, 1);
  return n.text({
    content: "advent of code 2026, day 1",
    font_family: SANS,
    font_weight: 500,
    font_size: 32,
    color: tween(hex(TEXT), hex(MUTED), INTRO.out, INTRO.settle),
    position: vec2(
      settle(LEFT, 96),
      settle(260, 84).add(tween(16, 0, INTRO.in, 14, ease.outCubic)),
    ),
    scale: vec2(scale, scale),
    opacity: tween(0, 1, INTRO.in, 10),
  });
}

/** A line of the intro rising in at `at` and clearing upward at the end of the intro. */
function line(content: string | readonly TextSpan[], y: number, at: number, mono = false): Raster {
  return n.text({
    content: typeof content === "string" ? content : [...content],
    font_family: mono ? MONO : SANS,
    font_weight: mono ? 500 : 400,
    font_size: mono ? 30 : 48,
    color: MUTED,
    position: vec2(LEFT, tween(y + 20, y, at, 14, ease.outCubic).add(lift)),
    opacity: tween(0, 1, at, 10).mul(leaving),
  });
}

/** The day's title, its name and the problem in three lines, before the input starts. */
export function intro(): Raster {
  const lines = LINES.map((spans, i) => line(spans, 470 + i * 76, INTRO.lines + i * INTRO.gap));
  return stack(
    title(),
    line("dusty shed", 360, INTRO.in + 6),
    ...lines,
    line(
      `the puzzle's example input: ${INPUT.length} ids`,
      760,
      INTRO.lines + 3 * INTRO.gap + 10,
      true,
    ),
  );
}
