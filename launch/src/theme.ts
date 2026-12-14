import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;
export const FPS = 60;
export const CX = W / 2;
export const CY = H / 2;

/** The release the end title announces. */
export const RELEASE = "0.5.0";

export const INK: HexColor = "#17120f";
export const PAPER: HexColor = "#f4efe4";
export const ORANGE: HexColor = "#ee5b24";
export const RED: HexColor = "#d62839";
export const PINK: HexColor = "#ff7aa8";
export const YELLOW: HexColor = "#ffd23f";
export const GREEN: HexColor = "#1fa463";
export const FOREST: HexColor = "#0f4c3a";
export const MINT: HexColor = "#b9ecd4";
export const PEACH: HexColor = "#ffc7a6";
/** Shadows are warm, so paper reads as lying on paper. */
export const SHADOW: HexColor = "#1c0a04";
export const WHITE: HexColor = "#ffffff";
export const BLACK: HexColor = "#000000";

export const fonts = defineAssets({ "Instrument Serif": "font", "Geist Mono": "font" });
export const SERIF = fonts["Instrument Serif"];
export const MONO = fonts["Geist Mono"];

/** `color` at opacity `a`, as eight-digit hex. */
export function alpha(color: HexColor, a: number): HexColor {
  return `${color}${Math.round(a * 255)
    .toString(16)
    .padStart(2, "0")}`;
}
