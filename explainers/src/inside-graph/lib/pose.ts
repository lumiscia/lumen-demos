import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import type { Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";

/** Where a drawing laid out in its own pixels sits on screen, and at what scale. */
export interface Pose {
  readonly x: Num;
  readonly y: Num;
  readonly scale: Num;
}

/** Draws `drawings`, laid out in the pose's local pixels, where the pose puts them. */
export function placed(pose: Pose, drawings: Drawing[]): Drawing {
  return n.merge_2d({
    position: e.vec2(pose.x, pose.y),
    scale: e.vec2(pose.scale, pose.scale),
    drawings,
  });
}

/** `pixels` on screen, in the pose's local pixels: for lines that keep their weight at any scale. */
export function hairline(pose: Pose, pixels: number): Num {
  return typeof pose.scale === "number"
    ? pixels / pose.scale
    : e.expr<number>`${pixels} / ${pose.scale}`;
}

/** A local length that never draws thinner than a screen pixel. */
export function atLeastPixel(pose: Pose, length: number): Num {
  return typeof pose.scale === "number"
    ? Math.max(length, 1 / pose.scale)
    : e.max(length, hairline(pose, 1));
}

/** Screen coordinates of a point in a pose's local pixels. */
export function local(pose: Pose, x: Num, y: Num) {
  return { x: plus(pose.x, times(x, pose.scale)), y: plus(pose.y, times(y, pose.scale)) };
}

/** Interpolates between two poses by `progress`; either pose may itself be moving. */
export function blend(from: Pose, to: Pose, progress: Num): Pose {
  const mix = (a: Num, b: Num) => plus(a, times(progress, plus(b, times(-1, a))));
  return { x: mix(from.x, to.x), y: mix(from.y, to.y), scale: mix(from.scale, to.scale) };
}

export function offset(pose: Pose, x: Num, y: Num): Pose {
  return { x: plus(pose.x, x), y: plus(pose.y, y), scale: pose.scale };
}
