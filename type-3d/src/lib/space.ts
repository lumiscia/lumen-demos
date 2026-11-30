/** A point or direction in the scene, in world units. */
export type Point = readonly [number, number, number];

/** `a` plus `k` times `b`. */
export function add(a: Point, b: Point, k = 1): Point {
  return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
}

export function length(a: Point): number {
  return Math.hypot(a[0], a[1], a[2]);
}

export function unit(a: Point): Point {
  const l = length(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

const RAD = Math.PI / 180;

/** `p` turned as a node's `rotation` turns it: yaw about Y, then pitch about X, then roll about Z. */
export function turn(p: Point, [pitch, yaw, roll]: Point): Point {
  const [cr, sr] = [Math.cos(roll * RAD), Math.sin(roll * RAD)];
  const [cp, sp] = [Math.cos(pitch * RAD), Math.sin(pitch * RAD)];
  const [cy, sy] = [Math.cos(yaw * RAD), Math.sin(yaw * RAD)];
  const a: Point = [p[0] * cr - p[1] * sr, p[0] * sr + p[1] * cr, p[2]];
  const b: Point = [a[0], a[1] * cp - a[2] * sp, a[1] * sp + a[2] * cp];
  return [b[0] * cy + b[2] * sy, b[1], -b[0] * sy + b[2] * cy];
}
