import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

import type { Colour } from "./puzzle.js";

export const W = 1920;
export const H = 1080;

export const WHITE: HexColor = "#F4F6FA";
export const STEEL: HexColor = "#A9B6D2";
export const INK: HexColor = "#111318";

/**
 * The sky overhead, lower down and at the horizon, and its clouds in light and in shade. The
 * vignette darkens towards `dusk`.
 */
export const SKY = {
  zenith: "#0A4FC4",
  azure: "#2A8DF2",
  horizon: "#8FD3FA",
  lit: "#FFFFFF",
  shade: "#86AFE0",
  dusk: "#56699A",
} as const satisfies Record<string, HexColor>;
export const HILLS: readonly [HexColor, HexColor] = ["#16A34A", "#12976A"];
/** The fields' ground and furrows. */
export const FIELD: HexColor = "#12823A";
export const FURROW: HexColor = "#22A544";
/** The greens each crop grows in; a plant takes one at random. */
export const GREENS = {
  sprout: ["#4BE04F", "#8CF03C", "#22B84A", "#63D62E"],
  cabbage: ["#1FD6A0", "#2BE38A", "#12B088", "#57E6A8"],
  flower: ["#2FBF45", "#57CF3A", "#1E9E4A"],
  corn: ["#A6E22E", "#7FD128", "#C8EA3A", "#5CBF30"],
  grass: ["#7BE03A", "#36C24A", "#B2E83C", "#1FA85A"],
} as const satisfies Record<string, readonly [HexColor, ...HexColor[]]>;
/** The flowers' heads. */
export const BLOOMS: readonly [HexColor, ...HexColor[]] = ["#FFD91A", "#B06BFF", "#FFFFFF"];
export const TREES: readonly [HexColor, ...HexColor[]] = [
  "#0B8A4C",
  "#0F9A50",
  "#0A7A58",
  "#1FA64A",
];
/** The track the waypoints stand on, and the soil in front of it. */
export const TRACK: HexColor = "#36178C";
export const SOIL: HexColor = "#220A55";

/** Each waypoint's colour, and the darker one its side is. */
export const RAINBOW: Readonly<
  Record<Colour, { readonly face: HexColor; readonly side: HexColor }>
> = {
  r: { face: "#FF3D50", side: "#B5152F" },
  o: { face: "#FF8A1F", side: "#C2520A" },
  y: { face: "#FFDA1F", side: "#CF9C00" },
  g: { face: "#46E35A", side: "#149A3C" },
  b: { face: "#3395FF", side: "#0F56C8" },
  v: { face: "#A862FF", side: "#6420C9" },
};

export const FONTS = defineAssets({ Inter: "font", "Geist Mono": "font" });
export const SANS = FONTS.Inter;
export const MONO = FONTS["Geist Mono"];
