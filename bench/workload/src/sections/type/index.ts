import type { FontFamily } from "../../fonts.js";
import { colors } from "../../palette.js";
import { defineSection } from "../../section.js";
import { add, clamp, mul, sin, subtract, time, variable } from "../../term.js";
import type { Term } from "../../term.js";
import { articles } from "./prose.js";
export { compile, expression } from "../../term.js";
export type { Bindings, Term } from "../../term.js";

export const spec = defineSection({
  id: "type",
  title: "Type",
  summary:
    "Thirty seconds of text shaping and layout: three wrapped columns of about 3,000 words scrolling upward, a 40-glyph headline animated per glyph, and a monospaced counter whose text changes every frame.",
  seconds: 30,
  stills: [20, 150, 299, 600, 899],
});

export { colors } from "../../palette.js";

export interface TextStyle {
  readonly font: FontFamily;
  readonly size: number;
  readonly weight: number;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  readonly color: `#${string}`;
}
/**
 * Text placed by the top left of its first line box. With `width` each tool wraps it at that
 * measure itself; `paragraphSpacing` is the extra gap after every paragraph but the last.
 */
export interface TextBlock {
  readonly id: string;
  readonly style: TextStyle;
  readonly x: number;
  readonly y: number;
  readonly width?: number;
  readonly paragraphs: readonly string[];
  readonly paragraphSpacing: number;
}

const style = (
  font: FontFamily,
  size: number,
  weight: number,
  lineHeight: number,
  color: TextStyle["color"] = colors.ink,
  letterSpacing = 0,
): TextStyle => ({ font, size, weight, lineHeight, letterSpacing, color });

const measure = 540;
const gutter = 50;
const columnTop = 330;
const columnStyles = {
  heading: { style: style("Instrument Serif", 56, 400, 64), offset: 0 },
  byline: { style: style("Geist Mono", 15, 500, 20, colors.orange, 1.5), offset: 76 },
  dek: { style: style("Geist", 24, 600, 32), offset: 108 },
  body: { style: style("Geist", 19, 400, 29), offset: 228 },
} as const;

/** Every column block, before the scroll moves them all upward together. */
export const columns: readonly TextBlock[] = articles.flatMap((article, index) => {
  const x = 100 + index * (measure + gutter);
  const block = (
    part: keyof typeof columnStyles,
    paragraphs: readonly string[],
    width?: number,
  ): TextBlock => ({
    id: `column-${index}-${part}`,
    style: columnStyles[part].style,
    x,
    y: columnTop + columnStyles[part].offset,
    ...(width === undefined ? {} : { width }),
    paragraphs,
    paragraphSpacing: part === "body" ? 12 : 0,
  });
  return [
    block("heading", [article.heading]),
    block("byline", [article.byline]),
    block("dek", [article.dek], measure),
    block("body", article.paragraphs, measure),
  ];
});
/** Vertical offset of the whole column block. */
export const scroll: Term = mul(-64, time);

/** Paper over the top of the frame, hiding the columns as they scroll beneath the headline. */
export const band = { height: 296, rule: { x: 100, y: 282, width: 1720, height: 2 } } as const;

export const subtitle: TextBlock = {
  id: "subtitle",
  style: style("Geist", 36, 300, 44),
  x: 104,
  y: 196,
  paragraphs: ["Notes on reading, timing and print"],
  paragraphSpacing: 0,
};

const glyph = variable("glyph");
const local = subtract(time, mul(0.03, glyph));
const remaining = subtract(1, clamp(mul(1 / 0.7, subtract(local, 0.15))));
const arrive = mul(remaining, remaining, remaining);

/**
 * Each glyph rises and untwists into place on its own staggered clock, then keeps riding a wave
 * that travels along the line. Terms read `glyph`, the character index counting spaces.
 */
export const headline = {
  text: "Each letter moves on its own small clock",
  style: style("Instrument Serif", 100, 400, 120),
  x: 100,
  y: 40,
  offsetY: add(mul(80, arrive), mul(16, sin(subtract(mul(2.2, time), mul(0.45, glyph))))),
  rotation: add(
    mul(-40, arrive),
    mul(9, sin(add(subtract(mul(1.7, time), mul(0.33, glyph)), 0.8))),
  ),
  opacity: mul(
    subtract(1, arrive),
    add(0.7, mul(0.3, sin(subtract(mul(2.6, time), mul(0.5, glyph))))),
  ),
} as const;

/** A tally that changes every frame, right-aligned so its right edge sits at `right`. */
/** The counter shows `square·f² + linear·f` at frame f, zero-padded to `digits`. */
const square = 11;
const linear = 911;
const digits = 7;

export const counter = {
  style: style("Geist Mono", 72, 300, 84, colors.blue),
  right: 1820,
  y: 172,
  square,
  linear,
  digits,
  /** Stays below 10^7, and below 2^24 so single-precision evaluation is exact too. */
  text: (frame: number) => String(square * frame * frame + linear * frame).padStart(digits, "0"),
  /** The same text as a Lumen expression. */
  expression: `format(${square} * frame * frame + ${linear} * frame, 0, ${digits}, '0')`,
} as const;

/** CSS for a text style, as React-style properties with explicit units. */
export function textCss(text: TextStyle) {
  return {
    color: text.color,
    fontFamily: `'${text.font}'`,
    fontSize: `${text.size}px`,
    fontWeight: text.weight,
    lineHeight: `${text.lineHeight}px`,
    letterSpacing: `${text.letterSpacing}px`,
  };
}
