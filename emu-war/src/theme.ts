import type { HexColor } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const INK: HexColor = "#22170F";
export const WHITE: HexColor = "#FFFFFF";
/** Contact shadows, warm so they sit in the sunlit footage. */
export const SHADOW: HexColor = "#2A170A";

export const KHAKI: HexColor = "#A48C57";
export const KHAKI_SHADE: HexColor = "#84703F";
export const HAT: HexColor = "#8C7448";
export const HAT_SHADE: HexColor = "#6E5A35";
export const BAND: HexColor = "#5A4A30";
export const LEATHER: HexColor = "#7B4A26";
export const BRASS: HexColor = "#E2B454";

export const STEEL: HexColor = "#50545A";
export const STEEL_SHADE: HexColor = "#3A3D42";
export const WOOD: HexColor = "#93602F";
export const WOOD_SHADE: HexColor = "#724622";

export const FEATHER: HexColor = "#5E4835";
export const FEATHER_SHADE: HexColor = "#463427";
export const SKIN: HexColor = "#8C9BB0";
export const SKIN_SHADE: HexColor = "#6F7D93";
export const BEAK: HexColor = "#4D4640";
export const EYE: HexColor = "#1A120C";
/** An emu's legs: a grey line inside a thicker ink one. */
export const LEG: HexColor = "#857A6C";

/** Outline weights in screen pixels, whatever a figure's scale. */
export const LINE = 8;
export const FINE = 5;
export const HAIRLINE = 3;

export const CAPTION_FONT = assets["Bricolage Grotesque"];
