import { assets } from "./assets.js";

export const W = 1080;
export const H = 1920;

export type Hex = `#${string}`;

export const WHITE: Hex = "#FFFFFF";
export const INK: Hex = "#0E0F12";
export const CLEAR: Hex = "#00000000";
/** The pill behind the word being said. */
export const ACCENT: Hex = "#16C964";
/** The pill behind the payoff word. */
export const HOT: Hex = "#FF4A3D";
/** The unfilled part of the progress bar. */
export const TRACK: Hex = "#FFFFFF40";

export const CAPTION_FONT = assets["Bricolage Grotesque"];
