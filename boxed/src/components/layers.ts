import {
  nodes as n,
  expressions as e,
  type NodeValue,
  type Num,
  type HexColor,
  type NodeProps,
} from "@lumiscia/lumen-shared";
import { media } from "../media.js";

export type Raster = NodeValue<"raster">;
export type ImagePath = Extract<keyof typeof media, `media/${string}.${"png" | "jpg"}`>;
export const frameSize = { width: 1920, height: 1440 };
export const bg = (paint: HexColor) => n.background({ paint });
export const stack = (...layers: Raster[]) => n.multimerge({ layers });
export const fade = (source: Raster, opacity: Num) => n.opacity({ source, opacity });
export const add = (base: Raster, overlay: Raster, opacity: Num = 1) =>
  n.merge({ base, overlay, opacity, blend_mode: "add" });
export const image = (path: ImagePath) => n.media_in({ source: media[path] });

export function place(
  path: ImagePath,
  x: Num,
  y: Num,
  scale: Num = 1,
  rotate: Num = 0,
  extra: Partial<NodeProps<"transform">> = {},
) {
  const asset = media[path];
  return n.transform({
    source: image(path),
    translate_x: e.num(x).sub(asset.width.div(2)),
    translate_y: e.num(y).sub(asset.height.div(2)),
    scale_x: scale,
    scale_y: scale,
    rotate,
    ...extra,
  });
}

export const zoom = (source: Raster, scale: Num, extra: Partial<NodeProps<"transform">> = {}) =>
  n.transform({ source, scale_x: scale, scale_y: scale, ...extra });
