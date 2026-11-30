import { EMU_STAND, stride, type EmuPose } from "./emu.js";
import { blink, type Pt } from "./ink.js";
import { STAND, walk, type SoldierPose } from "./soldier.js";

/** `a` eased toward `b` by `t`, field by field. Poses are plain numbers and points. */
export function blend<T>(a: T, b: T, t: number): T {
  if (typeof a === "number") return (a + ((b as number) - a) * t) as T;
  if (Array.isArray(a)) return a.map((v: unknown, i) => blend(v, (b as unknown[])[i], t)) as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(a as object))
    out[k] = blend(v, (b as Record<string, unknown>)[k], t);
  return out as T;
}

const wave = (f: number, period: number, phase = 0) =>
  Math.sin(((f + phase) / period) * Math.PI * 2);

/** An emu standing about: breathing, its neck swaying, blinking now and then. */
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

/** Head down at the ground, pecking. */
export const PECK: Partial<EmuPose> = { tilt: 20, head: [196, -70], nod: 62 };
/** Head up and back, startled. */
export const ALERT: Partial<EmuPose> = { tilt: 0, head: [124, -572], nod: -6, mood: -0.4 };

export const withPose = (pose: EmuPose, change: Partial<EmuPose>, t: number): EmuPose =>
  blend(pose, { ...pose, ...change }, t);

/** An emu in full flight: low and stretched out, feet a blur of strides. */
export function emuRun(f: number, period: number, length: number, seed: number): EmuPose {
  const phase = f / period + seed * 0.37;
  const { feet, bob } = stride(phase, length);
  return {
    ...EMU_STAND,
    body: [0, -282 - bob * 16],
    tilt: 14,
    head: [196 + wave(f, period / 2) * 4, -500 - bob * 10],
    nod: 10,
    feet,
    mood: -1,
  };
}

/** A soldier at ease: breathing, blinking. */
export function soldierIdle(
  f: number,
  pose: SoldierPose,
  blinks: readonly number[],
  seed = 0,
): SoldierPose {
  const breath = wave(f, 46, seed * 11) * 2.5;
  return {
    ...pose,
    hip: [pose.hip[0], pose.hip[1] + breath * 0.4],
    tilt: pose.tilt + wave(f, 62, seed * 5) * 1.5,
    blink: blink(f, blinks),
  };
}

/** A soldier trudging, slumped, arms hanging and swinging a little. */
export function soldierTrudge(f: number, period: number, length: number): SoldierPose {
  const { feet, hip, swing } = walk(f / period, length);
  const hand = (side: number, s: number): Pt => [
    side * 50 + s * 26 + 10,
    hip[1] + 8 + Math.abs(s) * -6,
  ];
  return {
    ...STAND,
    hip,
    feet,
    lean: 12,
    tilt: 16,
    look: [16, 8],
    mood: -1,
    smile: -1,
    hands: [hand(-1, swing), hand(1, -swing)],
  };
}
