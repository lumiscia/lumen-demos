import { INPUT, RANKED } from "./puzzle.js";

export const FPS = 30;

/**
 * The intro: the day's title comes up, the problem's lines follow `gap` frames apart from
 * `lines`, and at `out` the title shrinks into the corner as the lines clear.
 */
export const INTRO = { in: 2, lines: 20, gap: 16, out: 140, settle: 24 } as const;

/** During the intro the crates fall one at a time into a pile, landing `drop` frames after they fall. */
export const PILE = { first: INTRO.lines, step: 3, drop: 14 } as const;
export const piled = (i: number): number => PILE.first + i * PILE.step;

/**
 * As the intro clears they fly from the pile onto the shelf, top of the pile first, and the
 * ground turns ultramarine.
 */
export const SHELF = { first: INTRO.out + 4, step: 2, flight: 24 } as const;
export const shelved = (i: number): number => SHELF.first + (INPUT.length - 1 - i) * SHELF.step;

/** Each crate hops from the shelf onto its stack, `step` frames after the one before. */
export const HOP = {
  first: shelved(0) + SHELF.flight + 10,
  step: 5,
  flight: 14,
} as const;
export const hops = (i: number): number => HOP.first + i * HOP.step;
export const lands = (i: number): number => hops(i) + HOP.flight;

/** The stacks slide into order, tallest first, `stagger` frames apart by rank. */
export const RERANK = { at: lands(INPUT.length - 1) + 12, frames: 26, stagger: 3 } as const;
/** The three tallest bounce, and the rest fall away to make room. */
export const LOCK = RERANK.at + RERANK.frames + RERANK.stagger * (RANKED.length - 1) + 4;

/** The box grows one side at a time, each side's ID flying up into the equation as it does. */
export const BUILD = {
  ground: LOCK + 16,
  sides: [LOCK + 30, LOCK + 58, LOCK + 92] as const,
  frames: [20, 26, 32] as const,
} as const;

export const FRAMES = BUILD.sides[2] + BUILD.frames[2] + 75;
