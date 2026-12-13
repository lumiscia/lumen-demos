import { nodes as n, type NodeProps, type NodeValue, type Paint } from "@lumiscia/lumen-shared";
import { SHADOW } from "../theme.js";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Geometry = NodeValue<"geometry">;

export type ShapeProps = NodeProps<"shape_2d">;
export type PathProps = Omit<NodeProps<"path_2d">, "data">;
export type FillProps = Omit<NodeProps<"fill_2d">, "geometry" | "paint">;
export type StrokeProps = Omit<NodeProps<"stroke_2d">, "geometry" | "paint" | "width">;
type Length = NonNullable<ShapeProps["width"]>;

/** A rectangle's outline with its top left corner at `x, y`. */
export function rect(x: number, y: number, w: Length, h: Length, props: ShapeProps = {}): Geometry {
  return n.shape_2d({ position: [x, y], width: w, height: h, ...props });
}

/** A circle of diameter `d` centred on `cx, cy`, scaling and turning about its centre. */
export function circle(cx: number, cy: number, d: number, props: ShapeProps = {}): Geometry {
  return n.shape_2d({
    geometry_kind: "ellipse",
    position: [cx - d / 2, cy - d / 2],
    width: d,
    height: d,
    anchor: [d / 2, d / 2],
    ...props,
  });
}

export function outline(
  data: NonNullable<NodeProps<"path_2d">["data"]>,
  props: PathProps = {},
): Geometry {
  return n.path_2d({ data, ...props });
}

export function fill(geometry: Geometry, paint: Paint, props: FillProps = {}): Drawing {
  return n.fill_2d({ geometry, paint, ...props });
}

export function stroke(
  geometry: Geometry,
  paint: Paint,
  width: NonNullable<NodeProps<"stroke_2d">["width"]>,
  props: StrokeProps = {},
): Drawing {
  return n.stroke_2d({ geometry, paint, width, ...props });
}

/** Drawings one over another, the first lowest. */
export function group(...drawings: Drawing[]): Drawing {
  return n.merge_2d({ drawings });
}

/** Rasterizes drawings, the first lowest, in one pass. */
export function render(...drawings: Drawing[]): Raster {
  const [only] = drawings;
  return n.render_2d({ drawing: drawings.length === 1 && only ? only : group(...drawings) });
}

export interface ShadowOptions {
  readonly dx?: number;
  readonly dy?: number;
  readonly radius?: number;
  readonly opacity?: number;
}

/** `drawing` over a soft warm shadow of itself. */
export function shadowed(
  drawing: Drawing,
  { dx = 8, dy = 12, radius = 14, opacity = 0.3 }: ShadowOptions = {},
): Drawing {
  return n.shadow_2d({ drawing, shadows: [{ color: SHADOW, offset: [dx, dy], radius, opacity }] });
}

/** The light shadow of paper lying flat. */
export const LOW: ShadowOptions = { dx: 4, dy: 6, radius: 7, opacity: 0.25 };
