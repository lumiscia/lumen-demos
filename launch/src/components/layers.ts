import { nodes as n, type NodeProps, type NodeValue } from "@lumiscia/lumen-shared";
import type { Hex } from "../theme.js";

export type Layer = NodeValue<"raster">;
export type ShapeProps = NodeProps<"shape">;
export type PathProps = NodeProps<"path">;

const backgrounds = new Map<Hex, Layer>();

/** A flat fill. Each colour is one value, so a shot gets one node per colour. */
export function bg(color: Hex): Layer {
  let layer = backgrounds.get(color);
  if (layer === undefined) {
    layer = n.background({ paint: color });
    backgrounds.set(color, layer);
  }
  return layer;
}

export const clear = () => bg("#00000000");

export const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: Hex,
  extra: ShapeProps = {},
): Layer {
  return n.shape({
    geometry_kind: "rectangle",
    position: [x, y],
    width: w,
    height: h,
    fill_paint: fill,
    ...extra,
  });
}

/** A disc of diameter `d` centred on `cx, cy`, scaling and turning about its centre. */
export function disc(cx: number, cy: number, d: number, fill: Hex, extra: ShapeProps = {}): Layer {
  return n.shape({
    geometry_kind: "ellipse",
    position: [cx - d / 2, cy - d / 2],
    width: d,
    height: d,
    fill_paint: fill,
    anchor: [d / 2, d / 2],
    ...extra,
  });
}

export interface PathStyle extends Omit<PathProps, "data"> {
  readonly fill?: Hex;
  readonly stroke?: Hex;
  readonly width?: PathProps["stroke_width"];
}

/** Path data filled, stroked, or both, by which of `fill` and `stroke` are given. */
export function path(data: NonNullable<PathProps["data"]>, style: PathStyle): Layer {
  const { fill, stroke, width = 2, ...extra } = style;
  return n.path({
    data,
    fill_enabled: fill !== undefined,
    stroke_enabled: stroke !== undefined,
    ...(fill === undefined ? {} : { fill_paint: fill }),
    ...(stroke === undefined ? {} : { stroke_paint: stroke, stroke_width: width }),
    ...extra,
  });
}
