import {
  Expr,
  frame,
  nodes as n,
  when,
  type NodeProps,
  type NodeValue,
  type Num,
  type Paint,
  type Vec2,
  vec2,
} from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

type FillProps = Omit<NodeProps<"fill_2d">, "geometry" | "paint">;

/** A rectangle's outline from its top left corner. */
export const rect = (x: Num, y: Num, width: Num, height: Num, radius = 0): Geometry =>
  n.shape_2d({ position: vec2(x, y), width, height, border_radius: radius });

/** A circle's outline around `centre`. */
export function circle(centre: Vec2 | Expr<Vec2>, diameter: number): Geometry {
  const r = diameter / 2;
  return n.shape_2d({
    geometry_kind: "ellipse",
    position: centre instanceof Expr ? centre.sub([r, r]) : [centre[0] - r, centre[1] - r],
    width: diameter,
    height: diameter,
  });
}

export const fill = (geometry: Geometry, paint: Paint, props: FillProps = {}): Drawing =>
  n.fill_2d({ geometry, paint, ...props });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

/** `layer` from frame `from` until `to`, and nothing evaluated outside them. */
export const during = (from: number, to: number, layer: Raster): Raster =>
  n.switch({
    selected_layer: when(frame.gte(from).and(frame.lt(to)), 1, 0),
    layers: [n.background({ paint: "#00000000" }), layer],
  });
