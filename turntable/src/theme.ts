import type { NodeValue } from "@lumiscia/lumen-shared";

export type Layer = NodeValue<"raster">;
export type Scene = NodeValue<"scene">;
export type Hex = `#${string}`;

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

/** Where the model stands on screen, and where the copy column starts. */
export const STAGE_X = 680;
export const COPY_X = 1170;
export const COPY_W = 620;

export const PAPER: Hex = "#EEECE8";
export const LIGHT: Hex = "#F8F7F4";
export const EDGE: Hex = "#DEDAD4";
export const INK: Hex = "#1D1D1F";
export const GREY: Hex = "#6E6E73";
export const QUIET: Hex = "#8E8E93";

export const SANS = "Inter";
export const FAMILIES: readonly string[] = [SANS];
