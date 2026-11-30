import { nodes as n, type HexColor, type NodeProps, type NodeValue } from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

export type OutlineProps = Omit<NodeProps<"path_2d">, "data">;
export type InkProps = Omit<NodeProps<"stroke_2d">, "geometry" | "paint" | "width">;
export type Placement = Omit<NodeProps<"merge_2d">, "drawings">;

/** The outline of SVG path data, placed by `props`. */
export function outline(data: string, props: OutlineProps = {}): Geometry {
  return n.path_2d({ data, ...props });
}

/** A line of ink along `geometry`. */
export function ink(
  geometry: Geometry,
  paint: HexColor,
  width: number,
  props: InkProps = {},
): Drawing {
  return n.stroke_2d({ geometry, paint, width, ...props });
}

export function fill(geometry: Geometry, paint: HexColor): Drawing {
  return n.fill_2d({ geometry, paint });
}

/** Drawings one over another, the first lowest, placed together. */
export function group(drawings: readonly Drawing[], placement: Placement = {}): Drawing {
  return n.merge_2d({ drawings, ...placement });
}

/** Rasterizes drawings, the first lowest, in one pass. */
export function render(...drawings: Drawing[]): Raster {
  return n.render_2d({ drawing: group(drawings) });
}

/** Rasters one over another, the first lowest. */
export function stack(...layers: Raster[]): Raster {
  return n.raster_multimerge({ layers });
}
