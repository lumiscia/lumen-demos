import { nodes as n, vec2, type NodeValue, type Num } from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

const less = (value: Num, by: number): Num =>
  typeof value === "number" ? value - by : value.sub(by);

/** A circle of `diameter` centred on (`cx`, `cy`), scaled about its centre by `scale`. */
export function circle(cx: Num, cy: Num, diameter: number, scale: Num = 1): Geometry {
  const radius = diameter / 2;
  return n.shape_2d({
    geometry_kind: "ellipse",
    position: vec2(less(cx, radius), less(cy, radius)),
    anchor: [radius, radius],
    width: diameter,
    height: diameter,
    scale: vec2(scale, scale),
  });
}

/** Drawings one over another, the first lowest. */
export function group(...drawings: Drawing[]): Drawing {
  return n.merge_2d({ drawings });
}

/** Rasterizes drawings, the first lowest, in one pass. */
export function render(...drawings: Drawing[]): Raster {
  return n.render_2d({ drawing: group(...drawings) });
}

/** Rasters one over another, the first lowest. */
export function stack(...layers: Raster[]): Raster {
  return n.raster_multimerge({ layers });
}
