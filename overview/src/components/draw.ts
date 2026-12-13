import {
  expressions as e,
  nodes as n,
  type NodeSource,
  type NodeValue,
  type Num,
} from "@lumiscia/lumen-shared";

import type { Layer, Params } from "./layers.js";

export type Geometry = NodeValue<"geometry">;
export type Drawing = NodeSource<"drawing">;
type Pose = Pick<Params<"path_2d">, "position" | "scale" | "rotation" | "anchor">;
type Paint = NonNullable<Params<"fill_2d">["paint"]>;

export interface Box {
  readonly x: Num;
  readonly y: Num;
  readonly width: Num;
  readonly height: Num;
}

export function path(data: NonNullable<Params<"path_2d">["data"]>, pose: Pose = {}): Geometry {
  return n.path_2d({ data, ...pose });
}

export function rect({ x, y, width, height }: Box): Geometry {
  return n.shape_2d({ geometry_kind: "rectangle", position: e.vec2(x, y), width, height });
}

export function circle(cx: Num, cy: Num, diameter: Num): Geometry {
  return n.shape_2d({
    geometry_kind: "ellipse",
    position: e.vec2(cx, cy).sub(e.vec2(diameter, diameter).mul(0.5)),
    width: diameter,
    height: diameter,
  });
}

export function filled(
  geometry: Geometry,
  paint: Paint,
  params: Omit<Params<"fill_2d">, "paint"> = {},
): NodeValue<"drawing"> {
  return n.fill_2d({ paint, ...params, geometry });
}

export function stroked(
  geometry: Geometry,
  paint: Paint,
  width = 2,
  params: Omit<Params<"stroke_2d">, "paint" | "width"> = {},
): NodeValue<"drawing"> {
  return n.stroke_2d({ paint, width, ...params, geometry });
}

/** The drawings rasterized together in one pass, later ones over earlier ones. */
export function draw(...drawings: readonly Drawing[]): Layer {
  const [only] = drawings;
  return n.render_2d({
    drawing: drawings.length === 1 && only !== undefined ? only : n.merge_2d({ drawings }),
  });
}
