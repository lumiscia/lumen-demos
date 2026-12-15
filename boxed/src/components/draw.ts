import {
  expressions as e,
  nodes as n,
  type NodeValue,
  type NodeProps,
  type Num,
  type HexColor,
} from "@lumiscia/lumen-shared";

export type Drawing = NodeValue<"drawing">;
export type Geo = NodeValue<"geometry">;
export const group = (...drawings: Drawing[]) => n.merge_2d({ drawings });
export const draw = (...drawings: Drawing[]) => n.render_2d({ drawing: group(...drawings) });
export const fill = (geometry: Geo, paint: NonNullable<NodeProps<"fill_2d">["paint"]>) =>
  n.fill_2d({ geometry, paint });
export const stroke = (geometry: Geo, paint: HexColor, width: number) =>
  n.stroke_2d({ geometry, paint, width });
export const box = (x: number, y: number, width: number, height: number, border_radius = 0) =>
  n.shape_2d({ position: [x, y], width, height, border_radius });
export const oval = (x: number, y: number, w: number, h = w) =>
  n.shape_2d({
    geometry_kind: "ellipse",
    position: [x - w / 2, y - h / 2],
    width: w,
    height: h,
  });
export const path = (data: string) => n.path_2d({ data });
export const placed = (
  drawing: Drawing,
  x: Num,
  y: Num,
  rotation: Num = 0,
  sx: Num = 1,
  sy: Num = sx,
) =>
  n.merge_2d({
    drawings: [drawing],
    position: e.vec2(x, y),
    rotation,
    scale: e.vec2(sx, sy),
  });
