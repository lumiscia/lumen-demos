import { nodes as n, type NodeValue, type Paint } from "@lumiscia/lumen-sdk";

import { CLEAR } from "../theme.js";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A rectangle's outline, with rounded corners of `radius`. */
export const outline = ({ x, y, width, height }: Rect, radius = 0): Geometry =>
  n.shape_2d({ position: [x, y], width, height, border_radius: radius });

export const fill = (geometry: Geometry, paint: Paint): Drawing => n.fill_2d({ geometry, paint });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

/** `source` where `shape` covers it, and clear everywhere else. */
export const clipTo = (source: Raster, shape: Geometry): Raster =>
  n.merge({
    mask_mode: "alpha",
    base: n.background({ paint: CLEAR }),
    overlay: source,
    mask: render(fill(shape, "#FFFFFF")),
  });
