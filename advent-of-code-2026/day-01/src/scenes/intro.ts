import {
  ease,
  frame,
  nodes as n,
  sin,
  tween,
  vec2,
  type HexColor,
  type TextSpan,
} from "@lumiscia/lumen-sdk";

import { during, pathData, render, stack, type Drawing, type Raster } from "../lib/draw.js";
import { PILE } from "../layout.js";
import { INPUT } from "../puzzle.js";
import { DIM, H, MONO, MUTED, SANS, WHITE, faces } from "../theme.js";
import { INTRO } from "../timing.js";

const LEFT = 160;

/** The problem, a line at a time, with the words that matter picked out. */
const LINES: readonly (readonly TextSpan[])[] = [
  [
    { text: "the input is a list of " },
    { text: "container ids", color: faces(57).front },
    { text: ", one per line." },
  ],
  [
    { text: "find the " },
    { text: "three", color: faces(76).front },
    { text: " that appear " },
    { text: "most often", color: faces(43).front },
    { text: "," },
  ],
  [{ text: "then " }, { text: "multiply", color: faces(55).front }, { text: " them together." }],
];

const leaving = tween(1, 0, INTRO.out, 12, ease.inCubic);
const lift = tween(0, -30, INTRO.out, 12, ease.inCubic);

/**
 * "advent of code 2026, day 1": large in the intro, then shrinking into the top left corner. Its
 * font size eases rather than its scale, so the glyphs are drawn sharp at every size.
 */
function title(): Raster {
  const settle = (from: number, to: number) =>
    tween(from, to, INTRO.out, INTRO.settle, ease.inOutCubic);
  return n.text({
    content: "advent of code 2026, day 1",
    font_family: SANS,
    font_weight: 500,
    font_size: settle(70, 32),
    color: WHITE,
    position: vec2(
      settle(LEFT, 96),
      settle(260, 84).add(tween(16, 0, INTRO.in, 14, ease.outCubic)),
    ),
    opacity: tween(0, 1, INTRO.in, 10).mul(tween(1, 0.7, INTRO.out, INTRO.settle)),
  });
}

interface LineStyle {
  readonly mono?: boolean;
  readonly size?: number;
  readonly color?: HexColor;
}

/** A line of the intro rising in at `at` and clearing upward at the end of the intro. */
function line(
  content: string | readonly TextSpan[],
  y: number,
  at: number,
  { mono = false, size = 48, color = MUTED }: LineStyle = {},
): Raster {
  return n.text({
    content: typeof content === "string" ? content : [...content],
    font_family: mono ? MONO : SANS,
    font_weight: mono ? 500 : 400,
    font_size: size,
    color,
    position: vec2(LEFT, tween(y + 20, y, at, 14, ease.outCubic).add(lift)),
    opacity: tween(0, 1, at, 10).mul(leaving),
  });
}

/**
 * Light falling through the shed's window across the pile: three flat shafts, set from where the
 * pile stands, whose brightness breathes until the intro clears.
 */
function shafts(): Raster {
  const lit = tween(0, 1, INTRO.in, 30, ease.inOutSine).mul(tween(1, 0, INTRO.out, 24));
  const shaft = (offset: number, width: number, opacity: number, phase: number): Drawing => {
    const top = PILE.centre + offset;
    return n.fill_2d({
      geometry: n.path_2d({
        data: pathData([
          [top, -20],
          [top + width, -20],
          [top + width + 520 + width * 0.6, H + 20],
          [top + 520, H + 20],
        ]),
      }),
      paint: WHITE,
      opacity: sin(frame.mul(0.045).add(phase))
        .mul(opacity * 0.3)
        .add(opacity)
        .mul(lit),
    });
  };
  return render(
    during(
      0,
      INTRO.out + 24,
      shaft(-410, 190, 0.034, 0),
      shaft(-160, 110, 0.028, 2.1),
      shaft(10, 60, 0.024, 4),
    ),
  );
}

/** The day's title, its name and the problem in three lines, before the input starts. */
export function intro(): Raster {
  const lines = LINES.map((spans, i) => line(spans, 470 + i * 76, INTRO.lines + i * INTRO.gap));
  const last = INTRO.lines + LINES.length * INTRO.gap;
  return stack(
    shafts(),
    title(),
    line("dusty shed", 360, INTRO.in + 6),
    ...lines,
    line(`the puzzle's example input: ${INPUT.length} ids`, 760, last + 10, {
      mono: true,
      size: 30,
    }),
    line("rendered with lumiscia", 850, last + 24, { size: 26, color: DIM }),
  );
}
