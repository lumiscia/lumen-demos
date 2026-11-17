import { cubicBezier } from "@lumiscia/lumen-shared";
import { BEAT, H, W } from "./theme.js";

/** The frame `n` beats in. */
export const beat = (n: number): number => Math.round(n * BEAT);

/** Layout and camera moves: cubic-bezier(.6, 0, .15, 1). */
export const SMOOTH = cubicBezier([0.6, 0], [0.15, 1]);
/** Time ramps: symmetric, so a ramp runs fastest on its middle frame. */
export const RAMP = cubicBezier([0.65, 0], [0.35, 1]);
/** Arrivals: quick to start, long to settle. */
export const LAND = cubicBezier([0.2, 0.7], [0.1, 1]);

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

/** One passage of the edit, in film frames: when it is first seen, when it is covered, and its hit. */
export interface Passage {
  readonly start: number;
  readonly end: number;
  readonly hit: number;
}

export const BOWL: Passage = { start: 0, end: beat(5.5), hit: beat(2) };
export const FRONT: Passage = { start: beat(2.25), end: beat(9.5), hit: beat(6) };
export const CROCUS: Passage = { start: beat(6.25), end: beat(12.5), hit: beat(10) };

/** In a passage's own frames: it arrives as an inset in the one before, then grows over it. */
export const ARRIVE = around(beat(0.75), 36);
export const GROW = around(beat(2.25), 40);

/** Width of each side's crop bar for an aspect ratio of the visible picture. */
export const bars = (ratio: number): number => Math.max(0, (W - H * ratio) / 2);

/** The crop through the piece: each change eases across a hit, so the hit lands mid-move. */
export const CROP: readonly (readonly [frame: number, side: number])[] = [
  [0, bars(16 / 10)],
  [BOWL.hit - 20, bars(16 / 10)],
  [BOWL.hit + 20, bars(4 / 3)],
  [FRONT.hit - 20, bars(4 / 3)],
  [FRONT.hit + 20, bars(1)],
  [CROCUS.hit - 20, bars(1)],
  [CROCUS.hit + 20, bars(16 / 10)],
  [beat(12.5), bars(16 / 9)],
];
