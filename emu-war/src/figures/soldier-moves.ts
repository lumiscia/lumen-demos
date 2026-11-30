import { blink, wave } from "../lib/motion.js";
import type { Pt } from "../lib/vec.js";
import { footInStride } from "./rig.js";
import { STAND, type SoldierPose } from "./soldier.js";

/** `pose` held at ease: breathing, the head swaying a little, blinking on each of `blinks`. */
export function soldierIdle(
  f: number,
  pose: SoldierPose,
  blinks: readonly number[],
  seed: number,
): SoldierPose {
  const breath = wave(f, 46, seed * 11) * 2.5;
  return {
    ...pose,
    hip: [pose.hip[0], pose.hip[1] + breath * 0.4],
    tilt: pose.tilt + wave(f, 62, seed * 5) * 1.5,
    blink: blink(f, blinks),
  };
}

/** Trudging off, slumped, a stride of `length` every `period` frames, arms hanging and swinging. */
export function soldierTrudge(f: number, period: number, length: number): SoldierPose {
  const phase = f / period;
  const swing = Math.sin(phase * Math.PI * 2);
  const hipY = -170 - Math.abs(Math.cos(phase * Math.PI * 2)) * 6;
  const hand = (side: number, s: number): Pt => [
    side * 50 + s * 26 + 10,
    hipY + 8 - Math.abs(s) * 6,
  ];
  return {
    ...STAND,
    hip: [0, hipY],
    feet: [footInStride(phase, length, 22), footInStride(phase + 0.5, length, 22)],
    lean: 12,
    tilt: 16,
    look: [16, 8],
    mood: -1,
    smile: -1,
    hands: [hand(-1, swing), hand(1, -swing)],
  };
}
