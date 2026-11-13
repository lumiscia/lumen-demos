import {
  cos,
  nodes as n,
  sin,
  vec3,
  type Expr,
  type NodeInput,
  type NodeValue,
  type Num,
  type Vec3Value,
} from "@lumiscia/lumen-shared";

import { H, W } from "../theme.js";
import type { Raster } from "./layers.js";

export type Scene = NodeValue<"scene">;
type PlaneParams = NonNullable<NodeInput<"image_plane_3d">["params"]>;

/** Pixels in a world unit, so the frame is a 16 × 9 sheet in a scene. */
export const UNIT = 120;
/** Vertical field of view of the film's lens, in degrees. */
export const FOV = 40;
/** How far that lens stands from a sheet at the origin for the sheet to fill the frame exactly. */
export const LOCK = reach(H / UNIT);

/** How far the lens stands for the frame to be `height` world units tall at its target. */
export function reach(height: number): number {
  return height / 2 / Math.tan((FOV * Math.PI) / 360);
}

/** A frame-sized raster as a 16 × 9 sheet in the scene, facing +Z at the origin. */
export function sheet(source: Raster, params: PlaneParams = {}): Scene {
  return n.image_plane_3d({ width: W / UNIT, source, ...params });
}

const RAD = Math.PI / 180;

/** A point `distance` from the origin, `yaw` degrees round from +Z and `pitch` degrees up. */
export function orbit(yaw: Num, pitch: Num, distance: Num): Expr<Vec3Value> {
  const [a, b] = [mul(yaw, RAD), mul(pitch, RAD)];
  const flat = mul(cos(b), distance);
  return vec3(sin(a).mul(flat), mul(sin(b), distance), cos(a).mul(flat));
}

function mul(a: Num, b: Num): Num {
  if (typeof a !== "number") return a.mul(b);
  return typeof b === "number" ? a * b : b.mul(a);
}

/** `scene` as `camera` sees it: the first camera in a scene is the one that draws it. */
export function seen(scene: Scene, camera: Scene): Scene {
  return n.merge_3d({ objects: [camera, scene] });
}
