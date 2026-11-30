import type { NodeSource, NodeValue } from "@lumiscia/lumen-shared";

export type Raster = NodeSource<"raster">;
export type Layer = NodeValue<"raster">;
export type Hex = `#${string}`;

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

/** Side and bottom margin of the lower third. */
export const MARGIN = 120;

export const WHITE: Hex = "#FFFFFF";
export const SOFT: Hex = "#FFFFFFDE";
export const MUTED: Hex = "#FFFFFFA6";
export const RULE: Hex = "#FFFFFF80";
export const CLEAR: Hex = "#00000000";

export const SERIF = "Instrument Serif";
export const SANS = "Inter";
export const FAMILIES: readonly string[] = [SERIF, SANS];

/** When each part of the overlay comes and goes, in film frames. */
export const CUE = {
  tag: 8,
  address: 12,
  rule: 16,
  city: 26,
  price: 84,
  stats: 96,
  listingOut: 150,
  scrim: 172,
  agent: 186,
  agentOut: 222,
} as const;
