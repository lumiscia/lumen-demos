import {
  concat,
  expr,
  frame,
  nodes as n,
  when,
  type Expr,
  type NodeValue,
  type Num,
} from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Point = readonly [Num, Num];

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** `drawings` from frame `from` until `to`, and nothing evaluated outside them. */
export const during = (from: number, to: number, ...drawings: Drawing[]): Drawing =>
  n.switch_2d({
    selected_layer: when(frame.gte(from).and(frame.lt(to)), 0, -1),
    drawings: [n.merge_2d({ drawings })],
  });

/** A number as an expression, so constants and animated values do arithmetic alike. */
export const num = (value: Num): Expr<number> =>
  typeof value === "number" ? expr<number>(String(value)) : value;

/** SVG path data through `points`: a plain string when every point is fixed. */
export function pathData(points: readonly Point[], closed = true): string | Expr<string> {
  const parts = points.flatMap(([x, y], i) => [i === 0 ? "M " : " L ", x, " ", y]);
  if (closed) parts.push(" Z");
  return parts.every((part) => typeof part !== "object")
    ? parts.join("")
    : concat(parts[0] ?? "", ...parts.slice(1));
}

/** A repeatable spread of numbers in [0, 1). */
export function spread(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
