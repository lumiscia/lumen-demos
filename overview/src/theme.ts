export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** Margin that type keeps from the frame's edges, and the width that leaves. */
export const M = 70;
export const FULL = W - 2 * M;

export type Hex = `#${string}`;

export const BLACK = "#000000";
export const WHITE = "#ffffff";
export const DIM = "#8a8a8a";
export const ORANGE = "#ee5b24";
export const GREEN = "#3ddc84";
export const PINK = "#f6456a";
export const BLUE = "#7d9bff";
export const CLEAR = "#00000000";

export const SANS = "Geist";
export const MONO = "Geist Mono";
export const SERIF = "Instrument Serif";
/** Weight of the big lines. */
export const HEAVY = 600;

// Cell sizes: the grid's font size, which is a cell's height.
export const SMALL = 32;
export const MEDIUM = 48;
export const LARGE = 96;

/** Right-aligns a text node at `M` to the far margin. */
export const RIGHT = { max_width: FULL, alignment_horizontal: "right" } as const;
