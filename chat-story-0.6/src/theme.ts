import type { Hex } from "./lib/colour.js";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** One loop: the thread scrolls one whole story. */
export const FRAMES = 480;

export const FONT = "Bricolage Grotesque";

/** The flat ground the thread floats over. */
export const GROUND: Hex = "#3a6fe0";

export const INK: Hex = "#0b1024";
export const WHITE: Hex = "#ffffff";
/** Outgoing bubbles, and the clip's star. */
export const LIGHT: Hex = "#f6c945";
export const RED: Hex = "#d8473c";

/** The clip's night sky, and its far and near hills. */
export const CLIP_SKY: Hex = "#1c2a63";
export const FAR_HILL: Hex = "#1e6b55";
export const NEAR_HILL: Hex = "#3cbf7a";
