import { expressions as e } from "@lumiscia/lumen-shared";
import type { HexColor, Num } from "@lumiscia/lumen-shared";
import { rect, typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { atLeastPixel, hairline, placed, type Pose } from "../lib/pose.js";

/**
 * The frame every stage carries: a 960 × 540 sheet with "make it move." and a rocking orange
 * square. Each part is laid out in the sheet's own pixels and placed by a pose.
 */
export const sheet = { width: 960, height: 540 } as const;
export const square = { x: 640, y: 160, size: 232 } as const;

/** The artwork's own animation: the square rocks as the film plays. */
const rocking = e.sin(e.time.mul(0.8)).mul(7).add(-8);

/** The square's angle on a given film second, for frames frozen at that moment. */
export function angleAt(seconds: number): number {
  return Math.round((-8 + 7 * Math.sin(seconds * 0.8)) * 100) / 100;
}

export interface BlockOptions {
  readonly angle?: Num;
  readonly opacity?: Num;
  readonly color?: HexColor;
}

/** The hero square on its own, centred on (`x`, `y`) in screen pixels. */
export function block(x: Num, y: Num, size: Num, options: BlockOptions = {}): Drawing {
  const half = times(size, 0.5);
  return rect(
    {
      position: e.vec2(plus(x, times(half, -1)), plus(y, times(half, -1))),
      width: size,
      height: size,
      anchor: e.vec2(half, half),
      rotation: options.angle ?? rocking,
    },
    { fill: options.color ?? palette.orange, opacity: options.opacity ?? 1 },
  );
}

/** The sheet, with a hard ink shadow unless `shadow` is false. */
export function paper(pose: Pose, opacity: Num = 1, shadow = true): Drawing {
  return placed(pose, [
    ...(shadow ? [rect({ ...sheet, position: [14, 14] }, { fill: palette.ink, opacity })] : []),
    rect(sheet, {
      fill: palette.paper,
      stroke: palette.ink,
      width: hairline(pose, 2),
      opacity,
    }),
  ]);
}

export interface SquareOptions extends Omit<BlockOptions, "color"> {
  readonly grow?: Num;
}

/** The square in its place on the sheet. */
export function heroSquare(pose: Pose, options: SquareOptions = {}): Drawing {
  const half = square.size / 2;
  const grow = options.grow ?? 1;
  return placed(pose, [
    rect(
      {
        position: [square.x, square.y],
        width: square.size,
        height: square.size,
        anchor: [half, half],
        scale: e.vec2(grow, grow),
        rotation: options.angle ?? rocking,
      },
      { fill: palette.orange, opacity: options.opacity ?? 1 },
    ),
  ]);
}

export interface WordsOptions {
  readonly opacity?: Num;
  /** Horizontal slide of both lines, in the sheet's pixels. */
  readonly shift?: Num;
}

/** Where the two lines of "make it move." sit on the sheet. */
export const lines = {
  left: 74,
  make: { content: "make", y: 62, font_family: fonts.serif, font_size: 150 },
  move: {
    content: "it move.",
    y: 267,
    font_family: fonts.sans,
    font_size: 126,
    font_weight: 600,
    letter_spacing: -5,
  },
} as const;

export function words(pose: Pose, options: WordsOptions = {}): Drawing {
  const left = plus(lines.left, options.shift ?? 0);
  const ink = { fill: palette.ink, opacity: options.opacity ?? 1 };
  return placed(
    pose,
    [lines.make, lines.move].map(({ y, ...line }) =>
      typeset({ ...line, position: e.vec2(left, y) }, ink),
    ),
  );
}

export interface ImprintOptions {
  readonly opacity?: Num;
  /** How much of the rule and caption have printed, from 0 to 1. */
  readonly reveal?: Num;
}

/** The rule and caption along the bottom of the sheet. */
export function imprint(pose: Pose, options: ImprintOptions = {}): Drawing {
  const opacity = options.opacity ?? 1;
  const reveal = options.reveal ?? 1;
  return placed(pose, [
    rect(
      { position: [78, 468], width: times(800, reveal), height: atLeastPixel(pose, 1) },
      { fill: palette.ink, opacity },
    ),
    typeset(
      {
        content: "LUMEN   /   INSIDE THE GRAPH",
        font_family: fonts.mono,
        font_size: 13,
        position: [78, 487],
      },
      { fill: palette.ink, opacity: times(opacity, reveal) },
    ),
  ]);
}
