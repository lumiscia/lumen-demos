import type { Num } from "@lumiscia/lumen-shared";
import { plus, point, times } from "../../lib/num.js";

/** Where a 960 × 540 artwork-space drawing sits on screen. */
export interface Pose {
  readonly x: Num;
  readonly y: Num;
  readonly scale: Num;
}

/** Screen coordinates of a point in a pose's local space. */
export function local(pose: Pose, x: Num, y: Num) {
  return { x: plus(pose.x, times(x, pose.scale)), y: plus(pose.y, times(y, pose.scale)) };
}

export function at(pose: Pose, x: Num, y: Num) {
  const screen = local(pose, x, y);
  return point(screen.x, screen.y);
}

export function zoom(pose: Pose) {
  return point(pose.scale, pose.scale);
}

/** Interpolates between two poses by `progress`; either pose may itself be moving. */
export function blend(from: Pose, to: Pose, progress: Num): Pose {
  const mix = (a: Num, b: Num) => plus(a, times(progress, plus(b, times(-1, a))));
  return { x: mix(from.x, to.x), y: mix(from.y, to.y), scale: mix(from.scale, to.scale) };
}

export function offset(pose: Pose, x: Num, y: Num): Pose {
  return { x: plus(pose.x, x), y: plus(pose.y, y), scale: pose.scale };
}
