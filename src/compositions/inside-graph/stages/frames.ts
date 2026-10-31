import { appear, expression, gate, move, product, sum } from "../clock.js";
import { conveyed, conveyor, finished, rendered } from "../components/schedule.js";
import { angleAt, imprint, paper, square, words } from "../frame/artwork.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { blend } from "../graph/pose.js";
import { targetPose } from "../layout.js";
import { FRAME_COUNT, times } from "../timeline.js";

export const ENCODER_X = 760;

export function keyframe(index: number): boolean {
  return index % 5 === 0;
}
const PITCH = 270;
const FLOOR = 850;
const LANE = 472;

/** When frame `index` has slid fully under the encoder. */
export function consumed(index: number): number {
  return conveyed(ENCODER_X - slot(index));
}

function slot(index: number): number {
  return 500 - index * PITCH;
}

function drop(index: number): number {
  return times.readback + 0.5 + index * 0.28;
}

/** Each finished frame leaves the render target, is read back below, and rides into the encoder. */
export function frames(draw: Drawing): void {
  for (let index = 0; index < FRAME_COUNT; index++) {
    const frame = rendered[index];
    const born = frame ? finished(frame) : times.readback + 3;
    const parked: Pose = { x: slot(index), y: FLOOR, scale: 0.25 };
    let pose: Pose = parked;
    if (frame) {
      const stacked: Pose = { x: 70 + index * 14, y: 360 + index * 18, scale: 0.4 };
      pose = blend(
        blend(targetPose, stacked, move(0, 1, born, born + 0.45)),
        parked,
        move(0, 1, drop(index), drop(index) + 0.55),
      );
    }
    const moving: Pose = {
      x: sum(pose.x, expression(conveyor())),
      y: sum(pose.y, move(0, LANE - FLOOR, times.encode - 0.6, times.encode)),
      scale: pose.scale,
    };
    const visible = gate(born, consumed(index) + 0.2);
    const angle = angleAt(frame ? born : 25 + index * 0.45);
    // Between keyframes only the square changes, so the rest of the frame thins out on its way in.
    const near = conveyed(ENCODER_X - 420 - slot(index));
    const still = keyframe(index)
      ? visible
      : product(visible, sum(1, product(appear(near, near + 0.5), -0.82)));
    paper(draw, moving, still);
    words(draw, moving, { opacity: still });
    square(draw, moving, { opacity: visible, angle });
    imprint(draw, moving, { opacity: still });
  }
}
