import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** One loop: the thread scrolls one whole pass of the story. */
export const FRAMES = 480;

export const fonts = defineAssets({ "Bricolage Grotesque": "font" });
export const FONT = fonts["Bricolage Grotesque"];

/** The flat ground the thread floats over. */
export const GROUND: HexColor = "#3a6fe0";

export const INK: HexColor = "#0b1024";
export const WHITE: HexColor = "#ffffff";
/** Outgoing bubbles, and the clip's flower. */
export const LIGHT: HexColor = "#f6c945";
export const RED: HexColor = "#d8473c";

/** The clip's night sky, and its far and near hills. */
export const CLIP_SKY: HexColor = "#1c2a63";
export const FAR_HILL: HexColor = "#1e6b55";
export const NEAR_HILL: HexColor = "#3cbf7a";
