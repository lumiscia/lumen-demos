import { mixHex, type Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
/** One loop: the camera tracks one piece of work down the whole pipeline. */
export const FRAMES = 480;
/** One day on the shared landing clock: noon at frame 0, dusk at 60, night at 120, dawn at 180. */
export const DAY = 240;

/** The share of a phase, centred halfway to the next, over which the next one's colours wipe in. */
export const WIPE = 0.4;
/** How far the wipe's edge leans from upright, as run over rise. */
export const WIPE_SLANT = 0.26;

/**
 * The stations along the pipeline, in order. Encode closes one pipeline and opens the next: the
 * file it writes is what the next pipeline's shape is drawn from.
 */
export const STATIONS = ["encode", "shape", "rotate", "repeat", "colour", "render"] as const;
export type Station = (typeof STATIONS)[number];

/** The paper's colours, which follow the day. */
export interface Phase {
  readonly ground: Hex;
  readonly grid: Hex;
  readonly ruler: Hex;
}
export const SWATCHES = ["ground", "grid", "ruler"] as const satisfies readonly (keyof Phase)[];

/** Noon, dusk, night and dawn, a quarter of a day apart. */
export const PHASES: readonly Phase[] = [
  { ground: "#3a6fe0", grid: "#4b80e8", ruler: "#9fe8c8" },
  { ground: "#23306e", grid: "#2f3e86", ruler: "#59c3c3" },
  { ground: "#0f1638", grid: "#18224f", ruler: "#2f8f86" },
  { ground: "#2d4f9e", grid: "#3a5fb0", ruler: "#a8f0d0" },
];

export const INK: Hex = "#0b1024";
export const YELLOW: Hex = "#f6c945";
export const RED: Hex = "#e0453a";
export const GREEN: Hex = "#3cbf7a";
export const MINT: Hex = "#9fe8c8";
export const SKY: Hex = "#5f9be8";
export const BLUE: Hex = "#3a6fe0";
export const COBALT: Hex = "#2f5fd6";

/** Each station's colour, which fills its node. */
export const STATION_COLOURS: Readonly<Record<Station, Hex>> = {
  encode: SKY,
  shape: YELLOW,
  rotate: MINT,
  repeat: GREEN,
  colour: COBALT,
  render: RED,
};

/** The darker tone of a station's colour that its header and mechanism are drawn in. */
export const shade = (colour: Hex): Hex => mixHex(colour, INK, 0.32);

/** A frame render prints: a card in `ground` carrying the copies in `shapes`. */
export interface Look {
  readonly ground: Hex;
  readonly shapes: Hex;
}

/**
 * The frames render prints, in order. Colour paints the first, and the encoder keeps each frame's
 * ground as one bar of its file.
 */
export const LOOKS: readonly Look[] = [
  { ground: YELLOW, shapes: RED },
  { ground: RED, shapes: YELLOW },
  { ground: MINT, shapes: BLUE },
  { ground: SKY, shapes: RED },
  { ground: GREEN, shapes: YELLOW },
  { ground: BLUE, shapes: MINT },
];
