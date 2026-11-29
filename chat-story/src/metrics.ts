import { W } from "./theme.js";

/** Bubbles are drawn on a grid of cells this many pixels square, from their own corner. */
export const CELL = 6;

/** Message text: its size and the height each line takes. */
export const TEXT = { size: 56, line: 66, weight: 400 } as const;

/** Margin of the thread from the frame's sides. */
export const SIDE = 72;

/** A bubble's padding round its text. */
export const PAD = { x: 36, y: 24 } as const;

/** Widest a bubble grows before its text wraps. */
export const BUBBLE_MAX = Math.round(((W - 2 * SIDE) * 0.8) / CELL) * CELL;
export const TEXT_MAX = BUBBLE_MAX - 2 * PAD.x;

export const TYPING = { width: 31 * CELL, height: 19 * CELL } as const;

/** The clip, in cells of the art it is painted in, and the white frame round it. */
export const CLIP = { cols: 112, rows: 63, frame: 3 * CELL } as const;
export const CLIP_W = CLIP.cols * CELL;
export const CLIP_H = CLIP.rows * CELL;

/** Space between bubbles from one sender, and where the sender changes. */
export const GAP = { same: 30, change: 54 } as const;

/** Where the bottom of the newest bubble settles. */
export const BOTTOM = 1632;
