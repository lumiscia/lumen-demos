import { expressions as e } from "@lumiscia/lumen-shared";
import { beats } from "../timing.js";

/** A frame rendered on the GPU: when its passes start and how long each takes. */
export interface RenderedFrame {
  readonly start: number;
  readonly pass: number;
}

/** The first frame renders slowly enough to read; the rest accelerate into a stream. */
export const rendered: readonly RenderedFrame[] = [
  { start: beats.render, pass: 0.8 },
  { start: 25.6, pass: 0.18 },
  { start: 26.5, pass: 0.15 },
  { start: 27.2, pass: 0.12 },
  { start: 27.8, pass: 0.1 },
  { start: 28.3, pass: 0.08 },
];

export function finished(frame: RenderedFrame): number {
  return frame.start + frame.pass * 4;
}

/** Conveyor distance travelled since encoding began; it speeds up as frames stream in. */
export function conveyor() {
  const u = e.max(0, e.time.sub(beats.encode));
  return u.mul(150).add(u.mul(22).mul(u));
}

/** Film second at which the conveyor has carried a frame `distance` pixels. */
export function conveyed(distance: number): number {
  return beats.encode + (-150 + Math.sqrt(150 * 150 + 4 * 22 * distance)) / (2 * 22);
}

/** The plan runs three times, faster each time: a sense of a frame loop. */
export const cycles = [
  { start: beats.execute, step: 0.5 },
  { start: beats.execute + 2.1, step: 0.34 },
  { start: beats.execute + 3.6, step: 0.24 },
] as const;

/** When pass `index` executes in each cycle. */
export function executions(index: number): number[] {
  return cycles.map(({ start, step }) => start + index * step);
}

export const encoderX = 760;
const framePitch = 270;

export function keyframe(index: number): boolean {
  return index % 5 === 0;
}

/** Where frame `index` waits on the conveyor before encoding begins. */
export function slot(index: number): number {
  return 500 - index * framePitch;
}

/** When frame `index` has slid fully under the encoder. */
export function consumed(index: number): number {
  return conveyed(encoderX - slot(index));
}
