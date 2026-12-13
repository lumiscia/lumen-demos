import { defineAssets } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** Margin that type keeps from the frame's edges, and the width of a line between margins. */
export const MARGIN = 70;
export const LINE = W - 2 * MARGIN;

export type Hex = `#${string}`;

export const BLACK = "#000000";
export const WHITE = "#ffffff";
export const DIM = "#8a8a8a";
export const ORANGE = "#ee5b24";
export const GREEN = "#3ddc84";
export const PINK = "#f6456a";
export const BLUE = "#7d9bff";
export const CLEAR = "#00000000";

export const FONTS = defineAssets({
  Geist: "font",
  "Geist Mono": "font",
  "Instrument Serif": "font",
});
export type Font = (typeof FONTS)[keyof typeof FONTS];
export const SANS = FONTS.Geist;
export const MONO = FONTS["Geist Mono"];
export const SERIF = FONTS["Instrument Serif"];
/** Weight of the big lines. */
export const HEAVY = 600;
/** A Geist Mono character is this share of its font size wide. */
export const MONO_ADVANCE = 0.6;

// Sizes of the grids the film prints itself in: the font size, which is a cell's height.
export const SMALL = 32;
export const MEDIUM = 48;
export const LARGE = 96;

/** Right-aligns a text node to the far margin. */
export const RIGHT = { x: W - MARGIN, alignment_horizontal: "right" } as const;
