import type { NodeSource, NodeValue } from "@lumiscia/lumen-shared";

export type Raster = NodeSource<"raster">;
export type Layer = NodeValue<"raster">;
export type Hex = `#${string}`;

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export const GROUND: Hex = "#17181B";
export const LABEL: Hex = "#FFFFFF8C";
export const INK: Hex = "#121316";
export const MUTED: Hex = "#12131680";
export const WHITE: Hex = "#FFFFFF";
export const CLEAR: Hex = "#00000000";
export const STAR: Hex = "#F5A524";

export const SANS = "Inter";
export const MONO = "Geist Mono";
export const FAMILIES: readonly string[] = [SANS, MONO];

/**
 * The UGC clip, read by path from the package root. `thumb` is the region of the still at
 * `thumbFrame` that the product card shows, in source pixels.
 */
export const CLIP = {
  source: "output/footage/veo-serum.mp4",
  width: 720,
  height: 1280,
  /** Film frames of the clip skipped at the start, so the loop can dissolve into them. */
  lead: 9,
  thumbFrame: 150,
  thumb: { x: 420, y: 470, w: 300, h: 380 },
} as const;

/** One ad's cue sheet, in film frames before each variant's own lag. */
export const CUE = {
  hook: 6,
  card: 40,
  sticker: 54,
  rating: 78,
  cta: 150,
  tap: 176,
  out: 210,
  /** The clip dissolves from here into its own opening so the loop has no cut. */
  dissolve: 231,
} as const;
