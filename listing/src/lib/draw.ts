import {
  nodes as n,
  vec2,
  type NodeProps,
  type NodeValue,
  type Num,
  type Paint,
} from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

type FillProps = Omit<NodeProps<"fill_2d">, "geometry" | "paint">;

/** A rectangle's outline from its top left corner. */
export const rect = (x: Num, y: Num, width: Num, height: Num): Geometry =>
  n.shape_2d({ position: vec2(x, y), width, height });

export const fill = (geometry: Geometry, paint: Paint, props: FillProps = {}): Drawing =>
  n.fill_2d({ geometry, paint, ...props });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });
