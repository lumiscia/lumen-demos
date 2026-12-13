import {
  expressions as e,
  nodes as n,
  type NodeProps,
  type NodeValue,
  type Num,
  type Paint,
} from "@lumiscia/lumen-shared";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

/** A rectangle's outline from its top left corner. */
export const rect = (x: Num, y: Num, width: Num, height: Num, radius: Num = 0): Geometry =>
  n.shape_2d({ position: e.vec2(x, y), width, height, border_radius: radius });

/** An ellipse's outline from the top left corner of its bounds. */
export const ellipse = (x: Num, y: Num, width: Num, height: Num): Geometry =>
  n.shape_2d({ geometry_kind: "ellipse", position: e.vec2(x, y), width, height });

export const fill = (
  geometry: Geometry,
  paint: Paint,
  props: Omit<NodeProps<"fill_2d">, "geometry" | "paint"> = {},
): Drawing => n.fill_2d({ geometry, paint, ...props });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.multimerge({ layers });
