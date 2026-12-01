import { INPUT, RANKED, type Place } from "./puzzle.js";

export const FPS = 30;

/**
 * The intro: the day's title comes up, the problem's lines follow `gap` frames apart from
 * `lines`, and at `out` the title shrinks into the corner as the lines clear.
 */
export const INTRO = { in: 2, lines: 20, gap: 16, out: 140, settle: 24 } as const;

/** During the intro the crates fall one at a time into a pile, landing `drop` frames after they fall. */
export const FALL = { first: INTRO.lines, step: 3, drop: 14 } as const;
export const falls = (i: number): number => FALL.first + i * FALL.step;

/**
 * As the intro clears they fly from the pile onto the shelf, top of the pile first, and the
 * ground turns ultramarine.
 */
export const SHELVE = { first: INTRO.out + 4, step: 2, flight: 24 } as const;
export const shelves = (i: number): number => SHELVE.first + (INPUT.length - 1 - i) * SHELVE.step;

/** The crates hop from the shelf onto their stacks right to left, `step` frames apart. */
export const HOP = { first: shelves(0) + SHELVE.flight + 10, step: 5, flight: 14 } as const;
export const hops = (i: number): number => HOP.first + (INPUT.length - 1 - i) * HOP.step;
export const lands = (i: number): number => hops(i) + HOP.flight;
/** The leftmost crate lands last. */
export const LAST_LANDING = lands(0);

/** The stacks slide into order, tallest first, `stagger` frames apart by rank. */
export const RERANK = { at: LAST_LANDING + 12, frames: 26, stagger: 3 } as const;
/** The three tallest bounce, and the rest fall away to make room. */
export const LOCK = RERANK.at + RERANK.frames + RERANK.stagger * (RANKED.length - 1) + 4;

/** The ground turns back to ink for the box. */
export const INK_AGAIN = LOCK + 16;

/** The frames each side of the box takes to grow, and the pause before the next begins. */
const GROW = [20, 26, 32] as const;
const PAUSE = 8;

/** When winner `k`'s side of the box starts growing, and for how long. */
const side = (k: Place) => ({
  at: LOCK + 30 + GROW.slice(0, k).reduce((total, frames) => total + frames + PAUSE, 0),
  frames: GROW[k],
});
export const SIDES = [side(0), side(1), side(2)] as const;

export const FRAMES = SIDES[2].at + SIDES[2].frames + 75;
