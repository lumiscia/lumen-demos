export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

export const GROUND: Hex = "#EEECE7";
export const INK: Hex = "#141414";
/** Format labels on the ground. */
export const MUTED: Hex = "#1414148C";
export const WHITE: Hex = "#FFFFFF";
export const CLEAR: Hex = "#00000000";
export const CAPTION: Hex = "#FFE14D";

export const SANS = "Geist";
export const MONO = "Geist Mono";
export const SERIF = "Instrument Serif";
export const DISPLAY = "Anton";
export const FAMILIES: readonly string[] = [SANS, MONO, SERIF, DISPLAY];

/** The generated clip, read by path from the package root. */
export const CLIP = {
  source: "output/footage/veo-rain-street.mp4",
  width: 1280,
  height: 720,
} as const;

/** The clip leaves full frame for its three formats, holds them, and comes back for the loop. */
export const SPLIT_AT = 18;
export const SPLIT = 42;
export const JOIN_AT = 200;
export const JOIN = 32;
/** When each format's overlays are up. */
export const SHOW_AT = 62;
export const HIDE_AT = 190;
