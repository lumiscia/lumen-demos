import { concat, expr, nodes as n, type Expr, type NodeValue, type Num } from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Point = readonly [Num, Num];

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** A number as an expression, so constants and animated values do arithmetic alike. */
export const num = (value: Num): Expr<number> =>
  typeof value === "number" ? expr<number>(String(value)) : value;

/** SVG path data through `points`, closed unless it is an open line. */
export function pathData(points: readonly Point[], closed = true): Expr<string> {
  const parts = points.flatMap(([x, y], i) => [i === 0 ? "M " : " L ", x, " ", y]);
  return concat(parts[0] ?? "", ...parts.slice(1), closed ? " Z" : "");
}
