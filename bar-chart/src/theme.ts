import type { Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;

/** Swatches that follow the day, in the order the shader indexes them. */
export const SWATCHES = ["sky", "low", "land", "light"] as const;
export type Swatch = (typeof SWATCHES)[number];
export type Phase = Readonly<Record<Swatch, Hex>>;

/** Noon, dusk, night and dawn: the upper sky, a band above the ground, the ground and the sun. */
export const PHASES: readonly Phase[] = [
  { sky: "#3a6fe0", low: "#5f9be8", land: "#3cbf7a", light: "#f6c945" },
  { sky: "#23306e", low: "#4a5fae", land: "#1e6b55", light: "#f3c84a" },
  { sky: "#0f1638", low: "#1c2a63", land: "#16404a", light: "#ffd75e" },
  { sky: "#2d4f9e", low: "#59c3c3", land: "#2fae86", light: "#f7e38a" },
];

/** A bar's three visible faces, lit from the upper left. */
export interface Faces {
  readonly top: Hex;
  readonly front: Hex;
  readonly side: Hex;
}

/** One hue per bar: yellow, red, green, blue, sky, mint and white. */
export const BARS: readonly Faces[] = [
  { top: "#ffe25e", front: "#ffc933", side: "#c9a10a" },
  { top: "#f2554a", front: "#d8392f", side: "#96202a" },
  { top: "#5fe096", front: "#2fc472", side: "#13875a" },
  { top: "#5b88f5", front: "#3366ea", side: "#1d3ca8" },
  { top: "#8cc6ff", front: "#5eaaf4", side: "#3a72c4" },
  { top: "#c2ffe4", front: "#93ecc4", side: "#4fb497" },
  { top: "#ffffff", front: "#eef3fb", side: "#a9bad6" },
];

/** Outlines, shadows and the axis. */
export const INK: Hex = "#0b1024";
/** The moon. */
export const WHITE: Hex = "#ffffff";

/** Pixels the red and blue channels sit apart from green either way. */
export const SPLIT = 2;
