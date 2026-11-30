import type { Pt } from "../lib/vec.js";

/** Which way a limb's middle joint bends: clockwise (1) or anticlockwise (-1) from root to tip. */
export type Bend = 1 | -1;

/**
 * Two-bone IK: the middle joint of a limb of bone lengths `a` and `b` reaching from `root` toward
 * `tip`. A tip out of reach straightens the limb along the line to it.
 */
export function joint(root: Pt, tip: Pt, a: number, b: number, bend: Bend): Pt {
  const d = Math.min(Math.hypot(tip[0] - root[0], tip[1] - root[1]), (a + b) * 0.999);
  const base = Math.atan2(tip[1] - root[1], tip[0] - root[0]);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const angle = base + bend * Math.acos(Math.max(-1, Math.min(1, cos)));
  return [root[0] + a * Math.cos(angle), root[1] + a * Math.sin(angle)];
}

/**
 * A foot's place in a looping stride of `length` at `phase` (0..1 per two steps): it pushes back
 * along the ground for the first half and swings forward through the air, `lift` high, for the
 * second.
 */
export function footInStride(phase: number, length: number, lift: number): Pt {
  const t = ((phase % 1) + 1) % 1;
  if (t < 0.5) return [length / 2 - (t / 0.5) * length, 0];
  const s = (t - 0.5) / 0.5;
  return [-length / 2 + s * length, -Math.sin(Math.PI * s) * lift];
}
