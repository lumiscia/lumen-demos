import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1080;
export const H = 1920;

export const WHITE: HexColor = "#FFFFFF";
export const RED: HexColor = "#FF2A3F";
export const GOLD: HexColor = "#FFC61A";
export const GREEN: HexColor = "#5CF58C";
export const ICE: HexColor = "#8FDCFF";

/** The sky from overhead to the horizon, its clouds, and the far hills. `dusk` tints the vignette. */
export const SKY = {
  zenith: "#06309A",
  azure: "#1668E0",
  horizon: "#B4E2FF",
  lit: "#FFFFFF",
  shade: "#7FAEE8",
  hill: "#5E9DE6",
  snow: "#D6ECFF",
  wood: "#0B4A58",
  dusk: "#08309E",
} as const satisfies Record<string, HexColor>;

export const SNOW: HexColor = "#D9ECFF";
export const GROOVE: HexColor = "#5B93E0";
export const NEEDLES: readonly [HexColor, ...HexColor[]] = [
  "#0A7A34",
  "#086B3A",
  "#0E8A3C",
  "#0B7442",
];
export const TRUNK: HexColor = "#5A2F22";
export const CABLE: HexColor = "#0B5A34";

export const TAG_RED: HexColor = "#D4102B";
export const TAG_DARK: HexColor = "#96061E";

export const FONTS = defineAssets({ Inter: "font" });
export const SANS = FONTS.Inter;
