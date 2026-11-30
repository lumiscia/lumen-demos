import { W } from "./theme.js";

/** Bubbles are drawn on a grid of cells this many pixels square, from their own corner. */
export const CELL = 6;

/** Message text size. Its default line height, 1.2 times the size, is 66 px: 11 whole cells. */
export const TEXT_SIZE = 55;

/** Margin of the thread from the frame's sides. */
export const SIDE = 72;

/** A bubble's padding round its words. */
export const PAD = { x: 36, y: 24 } as const;

/** Widest a bubble grows before its words wrap. */
const BUBBLE_MAX = Math.round(((W - 2 * SIDE) * 0.8) / CELL) * CELL;
export const TEXT_MAX = BUBBLE_MAX - 2 * PAD.x;

/** The typing bubble, in pixels. */
export const TYPING = { width: 31 * CELL, height: 19 * CELL } as const;

/** The clip, in cells of the art it is painted in, inside a white frame `frame` cells wide. */
export const CLIP = { cols: 112, rows: 63, frame: 3 } as const;

/** Space between bubbles from one sender, and where the sender changes. */
export const GAP = { same: 30, change: 54 } as const;

/** Where the bottom of the newest bubble settles on the frame. */
export const BOTTOM = 1632;

/** Passes of the story on screen at once: enough that the oldest has left the top by the loop's end. */
export const PASSES = 3;
