import { nodes as n, type NodeInput, type Num } from "@lumiscia/lumen-shared";

import { minus, point } from "../lib/signals.js";
import type { Hex } from "../theme.js";
import type { Layer } from "./layers.js";

type ShapeParams = NonNullable<NodeInput<"shape">["params"]>;
type PathParams = NonNullable<NodeInput<"path">["params"]>;

interface Box {
  readonly x: Num;
  readonly y: Num;
  readonly width: Num;
  readonly height: Num;
}

export type RectOptions = ShapeParams &
  Box & { readonly fill: NonNullable<ShapeParams["fill_paint"]> };

export function rect({ x, y, width, height, fill, ...params }: RectOptions): Layer {
  return n.shape({
    geometry_kind: "rectangle",
    position: point(x, y),
    width,
    height,
    fill_paint: fill,
    ...params,
  });
}

export interface OutlineOptions extends Box {
  readonly stroke: Hex;
  readonly strokeWidth?: number;
  readonly radius?: Num;
}

/** An outlined rectangle. */
export function outline(options: OutlineOptions): Layer {
  const { x, y, width, height } = options;
  return n.shape({
    geometry_kind: "rectangle",
    position: point(x, y),
    width,
    height,
    border_radius: options.radius ?? 0,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: options.stroke,
    stroke_width: options.strokeWidth ?? 2,
  });
}

export type DiscOptions = ShapeParams & {
  readonly cx: Num;
  readonly cy: Num;
  readonly diameter: number;
  readonly fill: NonNullable<ShapeParams["fill_paint"]>;
};

export function disc({ cx, cy, diameter, fill, ...params }: DiscOptions): Layer {
  return n.shape({
    geometry_kind: "ellipse",
    position: point(minus(cx, diameter / 2), minus(cy, diameter / 2)),
    width: diameter,
    height: diameter,
    fill_paint: fill,
    ...params,
  });
}

export type StrokeOptions = PathParams & {
  readonly data: NonNullable<PathParams["data"]>;
  readonly paint: NonNullable<PathParams["stroke_paint"]>;
  readonly width?: number;
};

/** A path drawn as a line. */
export function stroke({ data, paint, width = 2, ...params }: StrokeOptions): Layer {
  return n.path({
    data,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: paint,
    stroke_width: width,
    ...params,
  });
}
