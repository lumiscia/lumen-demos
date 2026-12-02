import type { HexColor } from "@lumiscia/lumen-sdk";

import type { Colour } from "./puzzle.js";

export const W = 1920;
export const H = 1080;

export const WHITE: HexColor = "#F4F6FA";
export const STEEL: HexColor = "#A9B6D2";
export const INK: HexColor = "#111318";

/** The sky, which the fields also fade into with distance. */
export const SKY: HexColor = "#2D46CF";
/** The fields: the ground, furrows, the two crops on them, and the far trees. */
export const FIELD: HexColor = "#13593A";
export const FURROW: HexColor = "#1C7346";
export const CROPS: readonly [HexColor, HexColor] = ["#45B868", "#1FA088"];
export const TREE: HexColor = "#176B52";
/** The track the waypoints stand on, and the soil in front of it. */
export const TRACK: HexColor = "#1B2440";
export const SOIL: HexColor = "#16323B";

/** Each waypoint's colour, and the darker one its side is. */
export const RAINBOW: Readonly<
  Record<Colour, { readonly face: HexColor; readonly side: HexColor }>
> = {
  r: { face: "#F2545B", side: "#A92F3F" },
  o: { face: "#FF9040", side: "#B85A22" },
  y: { face: "#FFDF4D", side: "#BD9A1C" },
  g: { face: "#63E66D", side: "#2C9E4B" },
  b: { face: "#4AA3FF", side: "#2462BE" },
  v: { face: "#B07BFF", side: "#6C43BD" },
};

export const SANS = "Inter";
export const MONO = "Geist Mono";
