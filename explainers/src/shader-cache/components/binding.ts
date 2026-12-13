import { expressions as e } from "@lumiscia/lumen-shared";
import type { Expr, GradientPaint, HexColor, Num } from "@lumiscia/lumen-shared";
import { eased, ramp } from "../../lib/clock.js";
import { rect, typeset, type Drawing, type Ink } from "../../lib/draw.js";
import { fonts, palette } from "../../theme.js";

type Point = readonly [number, number];

/** A slot in the bind group or the uniform buffer. */
export interface Slot {
  readonly width: number;
  readonly height: number;
  readonly border_radius: number;
}

export function stripes(a: HexColor, b: HexColor, end: [number, number]): GradientPaint {
  return {
    type: "linear",
    spread: "repeat",
    start: [0, 0],
    end,
    stops: [
      { offset: 0, color: a },
      { offset: 0.5, color: a },
      { offset: 0.51, color: b },
      { offset: 1, color: b },
    ],
  };
}

export function label(
  content: string,
  position: Point,
  color: HexColor,
  opacity: Num,
  size = 26,
): Drawing {
  return typeset(
    { content, position: [position[0], position[1]], font_family: fonts.mono, font_size: size },
    { fill: color, opacity },
  );
}

/** A texture tile or value chip that flies in from off-stage and docks. */
export function arrival(from: Point, to: Point, start: number) {
  const fly = eased("out_cubic", start, 0.45);
  return e.vec2(fly.mul(to[0] - from[0]).add(from[0]), fly.mul(to[1] - from[1]).add(from[1]));
}

/** An incoming copy identical to what is already bound: it merges and nothing is written. */
export function match(from: Point, to: Point, start: number, slot: Slot, ink: Ink): Drawing {
  const merge = ramp(start + 0.45, 0.3);
  return rect(
    { ...slot, position: arrival(from, to, start) },
    {
      ...ink,
      stroke: palette.lime,
      width: 4,
      opacity: ramp(start, 0.05).mul(merge.oneMinus()).mul(0.85),
    },
  );
}

/** A lime ring expands off a resource that was kept. */
export function kept(at: Point, width: number, height: number, start: number): Drawing {
  const grow = eased("out_cubic", start, 0.5);
  const scale: Expr<number> = grow.mul(0.12).add(1);
  return rect(
    {
      position: [at[0] - 10, at[1] - 10],
      anchor: [width / 2 + 10, height / 2 + 10],
      width: width + 20,
      height: height + 20,
      border_radius: 14,
      scale: e.vec2(scale, scale),
    },
    { stroke: palette.lime, width: 5, opacity: ramp(start, 0.04).mul(grow.oneMinus()) },
  );
}
