import { RESTART } from "./puzzle.js";
import { FRAMES, JUMPS } from "./timing.js";

export type Point = readonly [number, number, number];

/** Waypoints stand `PITCH` apart on a winding track, which repeats every `BEND` waypoints. */
export const PITCH = 1.6;
const BEND = RESTART / 2;
const SWAY = 0.85;

/** How far the loop travels: everything in the fields repeats this often along X. */
export const LAP = RESTART * PITCH;

/** The height the robot stands at, on top of a waypoint. */
export const FLOOR = 0.44;
/** How far a landing presses a waypoint down. */
export const PRESS = 0.13;

/** The middle of the track at waypoint `i`, whole or between two. */
export const trackAt = (i: number): readonly [number, number] => [
  i * PITCH,
  Math.sin((i * 2 * Math.PI) / BEND) * SWAY,
];

/** Where along the strip, in waypoints, the robot is on frame `f` of this loop or those beside it. */
export function progressAt(f: number): number {
  const lap = Math.floor(f / FRAMES);
  return JUMPS.reduce((at, jump) => {
    const u = Math.min(1, Math.max(0, (f - lap * FRAMES - jump.at) / jump.frames));
    return at + (jump.to - jump.from) * u;
  }, lap * RESTART);
}

/**
 * The places along X where something that stands at `x` on line `z` of every lap is in the
 * camera's sight at some point in the loop, with room for its width and its shadow.
 */
export function everyLap(x: number, z: number): number[] {
  const away = Math.max(0, -z);
  return [-2, -1, 0, 1, 2, 3]
    .map((lap) => x + lap * LAP)
    .filter((at) => at > -10 - 0.9 * away && at < LAP + 10 + 0.68 * away);
}
