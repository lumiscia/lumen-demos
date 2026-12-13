import { nodes as n, vec2 } from "@lumiscia/lumen-shared";
import type { Num, NodeValue } from "@lumiscia/lumen-shared";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The drawings as one raster layer. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: drawings.length === 1 ? drawings[0]! : n.merge_2d({ drawings }) });

export const rectangle = ({ x, y, width, height }: Box, paint: `#${string}`, opacity?: number) =>
  n.fill_2d({
    geometry: n.shape_2d({ geometry_kind: "rectangle", width, height, position: vec2(x, y) }),
    paint,
    ...(opacity === undefined ? {} : { opacity }),
  });

export const disc = (x: Num, y: Num, size: number, paint: `#${string}`) =>
  n.fill_2d({
    geometry: n.shape_2d({
      geometry_kind: "ellipse",
      position: vec2(x, y),
      width: size,
      height: size,
    }),
    paint,
  });
