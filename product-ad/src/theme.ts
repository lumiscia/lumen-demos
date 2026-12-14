import type { HexColor } from "@lumiscia/lumen-shared";

import { adAssets, labelAssets } from "./assets.js";

export const W = 1920;
export const H = 1080;

/** One 9:16 ad, the size the template renders at. */
export const AD = { width: 504, height: 896 } as const;

export const GROUND: HexColor = "#17181B";
export const LABEL: HexColor = "#FFFFFF8C";
export const INK: HexColor = "#121316";
export const MUTED: HexColor = "#12131680";
export const WHITE: HexColor = "#FFFFFF";
export const CLEAR: HexColor = "#00000000";
export const STAR: HexColor = "#F5A524";
export const IDLE_BUTTON: HexColor = "#14151A59";

export const SANS = adAssets.Inter;
export const MONO = labelAssets["Geist Mono"];
