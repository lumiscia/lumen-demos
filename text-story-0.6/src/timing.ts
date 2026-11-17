import {
  cubicBezier,
  moves,
  tween,
  type EasingArg,
  type Expr,
  type Num,
} from "@lumiscia/lumen-shared";

import { BEAT } from "./theme.js";

/** The frame a beat lands on. */
export const at = (beat: number): number => Math.round(beat * BEAT);

/** The house ease, cubic-bezier(.6, 0, .15, 1): a slow start and a long, soft landing. */
export const SMOOTH = cubicBezier([0.6, 0], [0.15, 1]);
/** A gentler ease for things that grow in from nothing. */
export const BLOOM = cubicBezier([0.3, 0], [0.12, 1]);

/** 0 before the move, 1 after it: `frames` long and halfway through on frame `centre`. */
export function ramp(centre: number, frames: number, ease: EasingArg = SMOOTH): Expr<number> {
  return tween(0, 1, centre - frames / 2, frames, ease);
}

export interface Shift {
  /** The frame the move is halfway through. */
  readonly at: number;
  readonly by: Num;
  readonly frames?: number;
}

/** `base` moved by each shift in turn. Shifts may overlap, so motion never has to stop. */
export function drift(base: Num, shifts: readonly Shift[], ease: EasingArg = SMOOTH): Num {
  const steps = shifts
    .filter((shift) => shift.by !== 0)
    .map((shift) => {
      const frames = shift.frames ?? BEAT;
      return { by: shift.by, start: shift.at - frames / 2, duration: frames, ease };
    });
  return steps.length === 0 ? base : moves(base, steps);
}
