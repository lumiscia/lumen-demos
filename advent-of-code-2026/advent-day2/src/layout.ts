import { RESTART } from "./puzzle.js";
import { FRAMES, JUMPS } from "./timing.js";

export type Point = readonly [number, number, number];

/** Waypoints stand `PITCH` apart on a winding track, which repeats every `BEND` waypoints. */
export const PITCH = 1.6;
const BEND = RESTART / 2;
const SWAY = 0.85;

/** How far the loop travels: everything in the fields repeats this often along X. */
export const LAP = RESTART * PITCH;

/** A waypoint's drum. */
export const DRUM = { radius: 0.56, height: 0.3, base: 0.14 } as const;
/** The height the robot stands at. */
export const FLOOR = DRUM.base + DRUM.height;

/** The middle of the track at waypoint `i`, whole or between two. */
export const trackAt = (i: number): readonly [number, number] => [
  i * PITCH,
  Math.sin((i * 2 * Math.PI) / BEND) * SWAY,
];

/** Where along the strip, in waypoints, the robot is on frame `f` of this loop or those beside it. */
export function progressAt(f: number): number {
  if (f < 0) return progressAt(f + FRAMES) - RESTART;
  if (f >= FRAMES) return progressAt(f - FRAMES) + RESTART;
  let at = 0;
  for (const jump of JUMPS) {
    const u = Math.min(1, Math.max(0, (f - jump.at) / jump.frames));
    at += (jump.to - jump.from) * u;
  }
  return at;
}

/**
 * Whether the camera can see something standing at `x` on line `z` on any frame of the loop, with
 * room for its width and its shadow.
 */
export function inSight(x: number, z: number): boolean {
  const away = Math.max(0, -z);
  return x > -10 - 0.9 * away && x < LAP + 10 + 0.68 * away;
}

/** A repeatable spread of numbers in [0, 1). */
export function spread(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
