import {
  expressions as e,
  nodes as n,
  type Expr,
  type NodeValue,
  type Num,
  type Vec3Value,
} from "@lumiscia/lumen-shared";

import { H, W } from "../theme.js";
import type { Params, Raster } from "./layers.js";

export type Scene = NodeValue<"scene">;

/** Pixels in a world unit, so the frame is a 16 × 9 sheet in a scene. */
export const UNIT = 120;
/** Vertical field of view of the film's lens, in degrees. */
export const FOV = 40;

/** How far the lens stands for the frame to be `height` world units tall at its target. */
export function reach(height: number): number {
  return height / 2 / Math.tan((FOV * Math.PI) / 360);
}

/** How far the lens stands from a sheet at the origin for the sheet to fill the frame exactly. */
export const LOCK = reach(H / UNIT);

export type SheetOptions = Params<"image_plane_3d"> & { readonly opacity?: Num };

/** A frame-sized raster as a 16 × 9 sheet in the scene, facing +Z at the origin. */
export function sheet(source: Raster, { opacity, ...params }: SheetOptions = {}): Scene {
  // A wired material applies exactly as set, so it keeps the plane unlit and double-sided.
  const material =
    opacity === undefined
      ? {}
      : { material: n.material_3d({ unlit: true, double_sided: true, opacity }) };
  return n.image_plane_3d({ width: W / UNIT, source, ...params, ...material });
}

const RAD = Math.PI / 180;

/** A point `distance` from `about`, `yaw` degrees round from +Z and `pitch` degrees up. */
export function orbit(
  yaw: Expr<number>,
  pitch: Expr<number>,
  distance: Num,
  about: readonly [number, number, number] = [0, 0, 0],
): Expr<Vec3Value> {
  const [a, b] = [yaw.mul(RAD), pitch.mul(RAD)];
  const flat = e.cos(b).mul(distance);
  return e.vec3(
    e.sin(a).mul(flat).add(about[0]),
    e.sin(b).mul(distance).add(about[1]),
    e.cos(a).mul(flat).add(about[2]),
  );
}

/** `scene` as `camera` sees it: the first camera in a scene is the one that draws it. */
export function seen(scene: Scene, camera: Scene): Scene {
  return n.merge_3d({ objects: [camera, scene] });
}
