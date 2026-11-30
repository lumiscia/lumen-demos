import { clamp, fn, frame, vec2 } from "@lumiscia/lumen-shared";
import type { Expr, Num } from "@lumiscia/lumen-shared";
import { plus } from "../../lib/num.js";

export type FlightPose = readonly [
  frame: number,
  x: number,
  y: number,
  scale: number,
  rotation: number,
];

type Channel = 1 | 2 | 3 | 4;

/** A cubic Hermite step of `distance` that leaves at `entry` and arrives at `exit`. */
export const flightSegment = fn(
  "flight_segment(distance, entry, exit, phase)",
  (distance: Num, entry: Num, exit: Num, phase: Expr<number>) => {
    const square = phase.mul(phase);
    const cube = square.mul(phase);
    return square
      .mul(3)
      .sub(cube.mul(2))
      .mul(distance)
      .add(cube.sub(square.mul(2)).add(phase).mul(entry))
      .add(cube.sub(square).mul(exit));
  },
);

function velocity(poses: readonly FlightPose[], index: number, channel: Channel): number {
  const current = poses[index]!;
  const previous = poses[index - 1];
  const next = poses[index + 1];
  if (!previous) return next ? (next[channel] - current[channel]) / (next[0] - current[0]) : 0;
  if (!next) return (current[channel] - previous[channel]) / (current[0] - previous[0]);

  const before = current[0] - previous[0];
  const after = next[0] - current[0];
  const incoming = (current[channel] - previous[channel]) / before;
  const outgoing = (next[channel] - current[channel]) / after;
  if (incoming * outgoing <= 0) return 0;
  const firstWeight = 2 * after + before;
  const secondWeight = after + 2 * before;
  return (firstWeight + secondWeight) / (firstWeight / incoming + secondWeight / outgoing);
}

function rounded(value: number): number {
  return Math.round(value * 100_000) / 100_000;
}

// Monotone Hermite segments preserve velocity through the readable beats.
function channel(poses: readonly FlightPose[], component: Channel): Num {
  const first = poses[0];
  if (!first) throw new Error("A flight needs at least one pose.");
  const segments = poses.slice(1).flatMap((end, index) => {
    const start = poses[index]!;
    const duration = end[0] - start[0];
    if (duration <= 0) throw new Error("Flight frames must increase.");
    const distance = end[component] - start[component];
    if (distance === 0) return [];
    const entry = velocity(poses, index, component) * duration;
    const exit = velocity(poses, index + 1, component) * duration;
    const phase = clamp(frame.sub(start[0]).div(duration), 0, 1);
    return [flightSegment(rounded(distance), rounded(entry), rounded(exit), phase)];
  });
  return plus(first[component], ...segments);
}

/** Position, scale and rotation that pass through every pose. */
export function flight(poses: readonly FlightPose[]) {
  const scale = channel(poses, 3);
  return {
    position: vec2(channel(poses, 1), channel(poses, 2)),
    scale: vec2(scale, scale),
    rotation: channel(poses, 4),
  };
}
