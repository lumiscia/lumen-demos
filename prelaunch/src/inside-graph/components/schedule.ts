import { times } from "../timeline.js";

/** A frame rendered on the GPU: when its passes start and how long each takes. */
export interface RenderedFrame {
  readonly start: number;
  readonly pass: number;
}

/** The first frame renders slowly enough to read; the rest accelerate into a stream. */
export const rendered: readonly RenderedFrame[] = [
  { start: times.render, pass: 0.8 },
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
export function conveyor(): string {
  const u = `max(0, time - ${times.encode})`;
  return `(150 * ${u} + 22 * ${u} * ${u})`;
}

/** Film second at which the conveyor has carried a frame `distance` pixels. */
export function conveyed(distance: number): number {
  return times.encode + (-150 + Math.sqrt(150 * 150 + 4 * 22 * distance)) / (2 * 22);
}
