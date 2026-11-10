import { product, sum } from "../clock.js";
import type { Scalar } from "../clock.js";
import type { Pose } from "./drawing.js";

/** Interpolates between two poses by `progress`; either pose may itself be moving. */
export function blend(from: Pose, to: Pose, progress: Scalar): Pose {
  const mix = (a: Scalar, b: Scalar) => sum(a, product(progress, sum(b, product(-1, a))));
  return { x: mix(from.x, to.x), y: mix(from.y, to.y), scale: mix(from.scale, to.scale) };
}

export function offset(pose: Pose, x: Scalar, y: Scalar): Pose {
  return { x: sum(pose.x, x), y: sum(pose.y, y), scale: pose.scale };
}
