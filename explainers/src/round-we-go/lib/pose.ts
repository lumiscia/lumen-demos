import { frame, key, keyframes, vec2 } from "@lumiscia/lumen-sdk";
import type { Num } from "@lumiscia/lumen-sdk";

export type Pose = readonly [frame: number, x: number, y: number, scale: number, rotation: number];

function track(poses: readonly Pose[], pick: (pose: Pose) => number): Num {
  const [first, ...rest] = poses.map((pose) => key(pose[0], pick(pose)));
  if (!first) throw new Error("A flight needs at least one pose.");
  const start = pick(poses[0]!);
  if (poses.every((pose) => pick(pose) === start)) return start;
  return keyframes(frame, "smooth", first, ...rest);
}

/**
 * Position, scale and rotation through every pose. Smooth keys carry speed through each pose and
 * never overshoot, so a hold between two equal poses stays still.
 */
export function flight(poses: readonly Pose[]) {
  const scale = track(poses, (pose) => pose[3]);
  return {
    position: vec2(
      track(poses, (pose) => pose[1]),
      track(poses, (pose) => pose[2]),
    ),
    scale: vec2(scale, scale),
    rotation: track(poses, (pose) => pose[4]),
  };
}
