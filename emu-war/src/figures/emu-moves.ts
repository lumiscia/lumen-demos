import { blink, wave } from "../lib/motion.js";
import { blendEmu, EMU_STAND, type EmuPose } from "./emu.js";
import { footInStride } from "./rig.js";

/** Head down at the ground, pecking. */
export const PECK: Partial<EmuPose> = { tilt: 20, head: [196, -70], nod: 62 };
/** Head up and back, startled. */
export const ALERT: Partial<EmuPose> = { tilt: 0, head: [124, -572], nod: -6, mood: -0.4 };

/** `pose` eased by `t` toward the same pose with `change` applied. */
export const toward = (pose: EmuPose, change: Partial<EmuPose>, t: number): EmuPose =>
  blendEmu(pose, { ...pose, ...change }, t);

/** Standing about: breathing, the neck swaying, blinking on each of `blinks`. */
export function emuIdle(f: number, seed: number, blinks: readonly number[]): EmuPose {
  const bob = wave(f, 40, seed * 13) * 4;
  const sway = wave(f, 56, seed * 7);
  return {
    ...EMU_STAND,
    body: [0, EMU_STAND.body[1] + bob],
    head: [
      EMU_STAND.head[0] + sway * 10,
      EMU_STAND.head[1] + bob * 1.6 + wave(f, 33, seed * 5) * 5,
    ],
    nod: EMU_STAND.nod + sway * 6,
    blink: blink(f, blinks),
  };
}

/** In full flight: low and stretched out, a stride of `length` every `period` frames. */
export function emuRun(f: number, period: number, length: number, seed: number): EmuPose {
  const phase = f / period + seed * 0.37;
  const bob = Math.abs(Math.sin(phase * Math.PI * 2));
  return {
    ...EMU_STAND,
    body: [0, -282 - bob * 16],
    tilt: 14,
    head: [196 + wave(f, period / 2) * 4, -500 - bob * 10],
    nod: 10,
    feet: [footInStride(phase, length, 70), footInStride(phase + 0.5, length, 70)],
    mood: -1,
  };
}
