import {
  concat,
  ease,
  floor,
  format,
  glyph,
  min,
  mod,
  nodes as n,
  pow,
  textWidth,
  tween,
  vec2,
  when,
  type Arg,
  type EasingArg,
  type Expr,
  type NodeValue,
  type Num,
} from "@lumiscia/lumen-shared";

import type { Face } from "./theme.js";

export type Layer = NodeValue<"raster">;

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

/** `value * by + plus`, folded when everything is a literal. */
export function affine(value: Num, by: number, plus: Num = 0): Num {
  if (typeof value === "number")
    return typeof plus === "number" ? value * by + plus : plus.add(value * by);
  return value.mul(by).add(plus);
}

/** The font size at which `text` sets `width` wide, measured by the engine, capped at `largest`. */
export const sizeFor = (text: string, face: Face, width: number, largest: number): Expr<number> =>
  min(largest, pow(textWidth(text, 100, 0, face.family), -1).mul(width * 100));

/** How wide `text` sets at `size`. */
export const widthOf = (text: Arg<string>, face: Face, size: Num): Expr<number> =>
  textWidth(text, 100, 0, face.family).mul(size).div(100);

/** Top of a text box whose first baseline sits at `baseline`. */
export const topFor = (face: Face, size: Num, baseline: Num): Num =>
  affine(size, -face.baseline, baseline);

/** Top of a text box whose capitals start at `capTop`. */
export const topForCap = (face: Face, size: Num, capTop: Num): Num =>
  affine(size, face.cap - face.baseline, capTop);

/** `1284` as `1,284`. */
export const grouped = (value: number): string => Math.round(value).toLocaleString("en-US");

/** A running count as `1,284`, for counts under a million. */
export const groupedExpr = (value: Expr<number>): Expr<string> =>
  when(
    value.gte(1000),
    concat(format(floor(value.div(1000))), ",", format(mod(value, 1000), 0, 3, "0")),
    format(value),
  );

/** Whole steps from 0 to `to`, from `start` over `frames`. */
export const countUp = (
  to: number,
  start: number,
  frames: number,
  easing: EasingArg = ease.outExpo,
) => min(to, floor(tween(0, to + 0.5, start, frames, easing)));

/** Glyphs rising `by` pixels into place one after another from `start`. */
export function rise(start: number, by: Num, stagger = 1.2, frames = 20) {
  const at = glyph.mul(stagger).add(start);
  return {
    glyph_offset: vec2(0, tween(by, 0, at, frames, ease.outExpo)),
    glyph_opacity: tween(0, 1, at, frames * 0.4, ease.outCubic),
  };
}

/** 0 before `start`, easing to 1 over `frames`. */
export const enter = (start: number, frames = 20, easing: EasingArg = ease.outExpo) =>
  tween(0, 1, start, frames, easing);
