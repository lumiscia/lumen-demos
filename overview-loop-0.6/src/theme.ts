import { mixHex, type Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
/** One loop: the camera tracks one piece of work through the whole pipeline. */
export const FRAMES = 480;
/** One day: noon at frame 0, dusk at 60, night at 120 and dawn at 180, twice a loop. */
export const DAY = 240;

/** The share of a phase, centred halfway to the next, over which its colours wipe across. */
export const WIPE = 0.4;
/** How far the wipe's edge leans from upright, as run over rise. */
export const WIPE_SLANT = 0.26;

/**
 * The stations along the pipeline, in order. Encode closes one pipeline and opens the next: the
 * file it writes is the source the next shape is read from.
 */
export const STATIONS = ["encode", "shape", "rotate", "repeat", "colour", "render"] as const;
export type Station = (typeof STATIONS)[number];

/**
 * Where things sit in the world, in pixels at the camera's scale. Stations stand `spacing` apart
 * along the pipeline, which repeats every `STATIONS.length` stations. A node is `node` across
 * with a `header` band, centred at `nodeY`, and the work rides through it at `track`, the height
 * of its ports. The camera looks at `look` from `zoom` times closer than one world pixel to a screen pixel, and
 * a timeline ruler runs under the nodes at `ruler`.
 */
export const LAYOUT = {
  zoom: 1.35,
  spacing: 800,
  node: [520, 390],
  header: 72,
  nodeY: 540,
  look: 590,
  track: 576,
  ruler: 820,
  grid: 80,
} as const;
export const PERIOD = LAYOUT.spacing * STATIONS.length;

/** The work's sizes: the hexagon, its copies and their ring, and the card they are painted on. */
export const WORK = {
  hexagon: 112,
  copy: 30,
  ring: 66,
  card: [384, 216],
  /** The scale of a frame on its way to the encoder. */
  frame: 0.25,
  /** Degrees the rotate node turns the hexagon, and the ring turns between frames. */
  turn: 150,
  step: 10,
} as const;

/**
 * Frames each beat takes. The camera settles on a station every `beat` frames, `lag` after the
 * work there has begun. The pulse runs from encode to shape over `pulse`; after that a station
 * does its job over `work`, measured from its beat, and the work leaves for the next over
 * `glide`. Render prints a frame every `print` frames, and frames ride to the encoder at
 * `conveyor` pixels a frame.
 */
export const TIMING = {
  beat: 80,
  lag: 12,
  pulse: [22, 58],
  work: [-20, 20],
  glide: [24, 56],
  print: 8,
  conveyor: 12.5,
} as const;

/** Stroke widths and radii, in world pixels. */
export const STROKE = {
  grid: 4,
  outline: 6,
  shadow: 14,
  wire: 12,
  port: 18,
  pulse: 15,
  ink: 6,
  arc: 10,
  roller: 16,
  tick: 5,
  bead: 11,
} as const;

/** Swatches that follow the day, in the order the shader indexes them. */
export const SWATCHES = ["ground", "grid", "ruler"] as const;
export type Swatch = (typeof SWATCHES)[number];
export type Phase = Readonly<Record<Swatch, Hex>>;

/** Noon, dusk, night and dawn, a quarter of a day apart. */
export const PHASES: readonly Phase[] = [
  { ground: "#3a6fe0", grid: "#4b80e8", ruler: "#9fe8c8" },
  { ground: "#23306e", grid: "#2f3e86", ruler: "#59c3c3" },
  { ground: "#0f1638", grid: "#18224f", ruler: "#2f8f86" },
  { ground: "#2d4f9e", grid: "#3a5fb0", ruler: "#a8f0d0" },
];

export const INK: Hex = "#0b1024";
export const WHITE: Hex = "#ffffff";
export const YELLOW: Hex = "#f6c945";
export const RED: Hex = "#e0453a";
export const GREEN: Hex = "#3cbf7a";
export const MINT: Hex = "#9fe8c8";
export const SKY: Hex = "#5f9be8";
export const BLUE: Hex = "#3a6fe0";

/** Each station's colour, which fills its node. */
export const STATION_COLOURS: Readonly<Record<Station, Hex>> = {
  encode: SKY,
  shape: YELLOW,
  rotate: MINT,
  repeat: GREEN,
  colour: "#2f5fd6",
  render: RED,
};

/** The darker tone of a station's colour that its header and its mechanism are drawn in. */
export const shade = (colour: Hex): Hex => mixHex(colour, INK, 0.32);

/**
 * The frames render prints, each a ground and the colour of its copies. Colour paints the first;
 * the encoder keeps each frame's ground as one bar of the file.
 */
export const LOOKS: readonly (readonly [Hex, Hex])[] = [
  [YELLOW, RED],
  [RED, YELLOW],
  [MINT, BLUE],
  [SKY, RED],
  [GREEN, YELLOW],
  [BLUE, MINT],
];
