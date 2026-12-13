import {
  expressions as e,
  nodes as n,
  type Arg,
  type Expr,
  type NodeValue,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { INK, LINE, type Hex } from "../theme.js";

export type Drawing = NodeValue<"drawing">;
export type Raster = NodeValue<"raster">;

export const group = (...drawings: Drawing[]): Drawing => n.merge_2d({ drawings });

/** `drawings` with their origin at `position`, scaled about it by `size`. */
export const placed = (position: Vec2 | Expr<Vec2>, size: Num, ...drawings: Drawing[]): Drawing =>
  n.merge_2d({ position, scale: e.vec2(size, size), drawings });

export interface InkOptions {
  readonly width?: number;
  readonly paint?: Hex;
  /** How much of the line is drawn, from its start. */
  readonly trim?: Num;
}

/** An ink line along path data. */
export const ink = (
  data: Arg<string>,
  { width = LINE, paint = INK, trim = 1 }: InkOptions = {},
): Drawing => n.stroke_2d({ geometry: n.path_2d({ data }), paint, width, trim_end: trim });

/** A shape filled with `fill` and outlined in ink. */
export function inked(data: Arg<string>, fill: Hex, width: number): Drawing {
  const geometry = n.path_2d({ data });
  return group(n.fill_2d({ geometry, paint: fill }), n.stroke_2d({ geometry, paint: INK, width }));
}
