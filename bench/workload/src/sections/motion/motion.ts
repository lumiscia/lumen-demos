import { cycle } from "./constants.js";
import { add, clamp, cube, div, max, min, modulo, mul, sin, subtract, time } from "./scalar.js";
import type { Scalar } from "./scalar.js";
import type { Transform } from "./types.js";

/** Seconds since a shot began, wrapping every cycle so shot 3 hands over to shot 0 seamlessly. */
export const localTime = (shot: number): Scalar =>
  modulo(subtract(time, shot * cycle.shotSeconds), cycle.seconds);
export const progress = (shot: number, start: number, duration: number): Scalar =>
  clamp(div(subtract(localTime(shot), start), duration));
export const outCubic = (value: Scalar): Scalar => subtract(1, cube(subtract(1, value)));
export function outBack(value: Scalar): Scalar {
  const shifted = subtract(value, 1);
  return add(1, mul(2.1, cube(shifted)), mul(1.1, shifted, shifted));
}
/** 0 → 1 → 0 over a progress value; peaks at 0.5. */
export const bump = (value: Scalar): Scalar => mul(4, value, subtract(1, value));
export const lerp = (from: Scalar, to: Scalar, amount: Scalar): Scalar =>
  add(from, mul(subtract(to, from), amount));
/** Visible between two local times, with half-frame edges. */
export function window(shot: number, start: number, end: number): Scalar {
  const local = localTime(shot);
  return clamp(min(mul(subtract(local, start), 60), mul(subtract(end, local), 60)));
}
export const since = (shot: number, start: number): Scalar =>
  max(0, subtract(localTime(shot), start));

export const stationary: Transform = { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1 };
export function at(x: Scalar, y: Scalar): Transform {
  return { ...stationary, x, y };
}

/** A rigid group: one top-left pivot, rotation in degrees, uniform scale. */
export interface Pose {
  readonly x: Scalar;
  readonly y: Scalar;
  readonly angle: Scalar;
  readonly scale: Scalar;
  readonly opacity: Scalar;
}
/** Places a child at a local offset inside a posed group, so the group moves as one object. */
export function attach(pose: Pose, dx: number, dy: number): Transform {
  const radians = mul(Math.PI / 180, pose.angle);
  const sine = sin(radians);
  const cosine = sin(add(radians, Math.PI / 2));
  return {
    x: add(pose.x, mul(pose.scale, subtract(mul(dx, cosine), mul(dy, sine)))),
    y: add(pose.y, mul(pose.scale, add(mul(dx, sine), mul(dy, cosine)))),
    scaleX: pose.scale,
    scaleY: pose.scale,
    rotation: pose.angle,
    opacity: pose.opacity,
  };
}
