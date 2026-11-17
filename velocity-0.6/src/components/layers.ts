import { nodes as n, type NodeSource, type NodeValue, type Num } from "@lumiscia/lumen-shared";
import { CLEAR, OPAQUE, type Hex } from "../theme.js";

export type Raster = NodeSource<"raster">;
export type Layer = NodeValue<"raster">;

export const stack = (...layers: readonly Raster[]): Layer => n.raster_multimerge({ layers });

/** `overlay` where `mask` covers it, and nothing elsewhere. */
export const masked = (overlay: Raster, mask: Raster): Layer =>
  n.merge({ mask_mode: "alpha", base: n.background({ paint: CLEAR }), overlay, mask });

export interface Box {
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
}

/** A filled rectangle about its centre. */
export const rect = ({ cx, cy, w, h }: Box, fill: Hex = OPAQUE): Layer =>
  n.shape({
    geometry_kind: "rectangle",
    position: [cx - w / 2, cy - h / 2],
    width: w,
    height: h,
    fill_paint: fill,
  });

export interface Pose {
  readonly pivot: readonly [number, number];
  readonly x?: Num;
  readonly y?: Num;
  readonly scale?: Num;
  readonly rotate?: Num;
}

/** `source` turned and scaled about `pivot`, then moved. */
export const pose = (source: Raster, { pivot, x = 0, y = 0, scale = 1, rotate = 0 }: Pose): Layer =>
  n.transform({
    custom_pivot: true,
    pivot_x: pivot[0],
    pivot_y: pivot[1],
    translate_x: x,
    translate_y: y,
    scale_x: scale,
    scale_y: scale,
    rotate,
    source,
  });
