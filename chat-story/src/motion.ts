import { cubicBezier, ease, moves, tween, type Expr, type Num } from "@lumiscia/lumen-sdk";

/** The thread's glide when it makes room: a quick start and a long, soft landing. */
const GLIDE = cubicBezier([0.3, 0], [0.12, 1]);
/** Frames the thread takes to make room, centred on the change. */
const SETTLE = 18;
/** Frames a bubble takes to pop out of its tail corner. */
const POP = 12;

/** 0 before `at`, then up past 1 and back over `POP` frames. */
export const pop = (at: number): Expr<number> => tween(0, 1, at, POP, ease.outBack);

export interface Shift {
  /** The frame the move is halfway through. */
  readonly at: number;
  readonly by: Num;
}

/** `base` moved by each shift in turn, each `SETTLE` frames long. */
export const glide = (base: Num, shifts: readonly Shift[]): Expr<number> =>
  moves(
    base,
    shifts.map(({ at, by }) => ({ by, start: at - SETTLE / 2, duration: SETTLE, ease: GLIDE })),
  );
