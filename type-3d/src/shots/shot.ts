import type { Expr } from "@lumiscia/lumen-shared";
import type { Lens, Pose, Scene } from "../components/camera.js";
import type { Raster } from "../components/sky.js";
import type { Look } from "../components/word.js";
import type { Palette } from "../theme.js";

/**
 * One room of the journey. The camera passes through it on its own beats, and leaves through
 * something standing in it, which shows the next room before the camera gets there.
 */
export interface Room {
  readonly name: string;
  readonly palette: Palette;
  /** The camera's way through the room, in order; the last pose is its way out, passed on the room's crossing. */
  readonly poses: readonly Pose[];
  /** The room in 3D on `clock`: in colour, or as the matte of its way out. */
  readonly scene: (look: Look, clock: Expr<number>) => Scene;
  /** The room's sky, as `view` sees it. */
  readonly sky: (view: Lens, clock: Expr<number>) => Raster;
}
