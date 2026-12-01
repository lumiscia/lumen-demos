import { INPUT } from "./puzzle.js";

export const FPS = 30;

/** The title card holds for a second, then fades as the puzzle comes up. */
export const TITLE = { hold: 26, fade: 8 } as const;
/** The frame the puzzle starts coming in. */
export const PUZZLE = 26;

/** Frames between IDs leaving the tape, and the frames each takes to drop into its bar. */
export const STREAM = { first: 40, step: 7, flight: 12 } as const;

/** The frame ID `i` leaves the tape, and the frame it lands in its bar. */
export const leaves = (i: number): number => STREAM.first + i * STREAM.step;
export const lands = (i: number): number => leaves(i) + STREAM.flight;

const LAST_LANDING = lands(INPUT.length - 1);

/** The three most frequent bars turn gold and the rest fall back. */
export const LOCK = LAST_LANDING + 14;
/** The tape clears, the three IDs fly up and multiply out. */
export const EQUATION = LOCK + 26;
export const ANSWER_IN = EQUATION + 34;

export const FRAMES = ANSWER_IN + 90;
