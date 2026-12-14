import type { Expr } from "@lumiscia/lumen-shared";

import type { Pose } from "../components/camera.js";
import type { Raster, Scene } from "../lib/nodes.js";

/**
 * One room of the journey. The camera passes through it on its own beats, and leaves through
 * something standing in it, its way out, which shows the next room before the camera gets there.
 */
export interface Room {
  readonly name: string;
  /** The camera's way through the room, in order; the last pose is its way out. */
  readonly poses: readonly Pose[];
  /** The frame the camera is slowest on, at the room's second pose. */
  readonly settle: number;
  /** The frame the camera passes through the way out, at the room's last pose. */
  readonly crossing: number;
  /** The room in 3D on `clock`, its way out under the `WAY_OUT` matte. */
  readonly scene: (clock: Expr<number>) => Scene;
  /** The room's sky, as `camera` sees it. */
  readonly sky: (camera: Scene, clock: Expr<number>) => Raster;
}
