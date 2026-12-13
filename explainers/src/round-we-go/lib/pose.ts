import { expressions as e } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";

export type Pose = readonly [frame: number, x: number, y: number, scale: number, rotation: number];

function track(poses: readonly Pose[], pick: (pose: Pose) => number): Num {
  const [first, ...rest] = poses.map((pose) => e.key(pose[0], pick(pose)));
  if (!first) throw new Error("A flight needs at least one pose.");
  const start = pick(poses[0]!);
  if (poses.every((pose) => pick(pose) === start)) return start;
  return e.keyframes(e.frame, "smooth", first, ...rest);
}

/**
 * Position, scale and rotation through every pose. Smooth keys carry speed through each pose and
 * never overshoot, so a hold between two equal poses stays still.
 */
export function flight(poses: readonly Pose[]) {
  const scale = track(poses, (pose) => pose[3]);
  return {
    position: e.vec2(
      track(poses, (pose) => pose[1]),
      track(poses, (pose) => pose[2]),
    ),
    scale: e.vec2(scale, scale),
    rotation: track(poses, (pose) => pose[4]),
  };
}
