import {
  cubicBezier,
  frame,
  key,
  keyframes,
  tween,
  type EasingArg,
  type Expr,
} from "@lumiscia/lumen-shared";
import { BEAT, H, W } from "./theme.js";

/** The frame `n` beats in. */
export const beat = (n: number): number => Math.round(n * BEAT);

/** Camera and layout moves: cubic-bezier(.6, 0, .15, 1). */
export const SMOOTH = cubicBezier([0.6, 0], [0.15, 1]);
/** A bar sliding out: a gentler start than `SMOOTH`, and a long landing. */
export const GROW = cubicBezier([0.42, 0], [0.18, 1]);
/** Arrivals of type. */
export const LAND = cubicBezier([0.2, 0.7], [0.1, 1]);
/** The sweep along the leader: symmetric, fastest on its middle frame. */
export const SWEEP_EASE = cubicBezier([0.55, 0], [0.4, 1]);

/** A move of `frames` frames from frame `start`. */
export interface Span {
  readonly start: number;
  readonly frames: number;
}

/** A move of `frames` frames whose middle lands on `centre`. */
export const around = (centre: number, frames: number): Span => ({
  start: centre - frames / 2,
  frames,
});

/** 0 before `span`, 1 after it. */
export const ramp = ({ start, frames }: Span, ease: EasingArg = SMOOTH): Expr<number> =>
  tween(0, 1, start, frames, ease);

/** The camera's run along the leader to its end, while the next palette crosses the frame. */
export const SWEEP = around(beat(7), 60);
/** The rays behind the leader's number fall out of focus. */
export const FOCUS = around(beat(11), 44);
/** The torn edge of the next palette's sheet crosses the frame through these frames. */
export const WIPE: Span = { start: beat(6) + 2, frames: 52 };

/** Width of each side's crop bar for an aspect ratio of the visible picture. */
export const bars = (ratio: number): number => Math.max(0, (W - H * ratio) / 2);

/** The crop: it opens as the leader runs away, then closes round it to a square. */
const CROP: readonly (readonly [at: number, side: number])[] = [
  [0, bars(4 / 3)],
  [beat(3) - 22, bars(4 / 3)],
  [beat(3) + 22, bars(16 / 9)],
  [beat(8) - 22, bars(16 / 9)],
  [beat(8) + 22, bars(4 / 3)],
  [beat(10) - 22, bars(4 / 3)],
  [beat(10) + 22, bars(1)],
];

export function crop(): Expr<number> {
  const [first, ...rest] = CROP.map(([at, side]) => key(at, side, SMOOTH));
  if (first === undefined) throw new Error("The crop needs at least one key.");
  return keyframes(frame, first, ...rest);
}
