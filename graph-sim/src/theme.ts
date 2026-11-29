import type { Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
/** One loop and one day: noon at frame 0, dusk at 60, night at 120, dawn at 180. */
export const FRAMES = 240;
export const PHASE_FRAMES = FRAMES / 4;

/**
 * The share of a phase, centred halfway to the next, over which the flower morphs into the next
 * one and the next phase's colours wipe across the frame.
 */
export const MORPH = 0.55;
export const WIPE = 0.4;
/** How far the wipe's edge leans from upright, as run over rise. */
export const WIPE_SLANT = 0.26;

/** Times the tip runs round the flower in a loop. */
export const TRACES = 2;
/** The share of the flower behind the tip over which its line thins from the head to the rest. */
export const TRAIL = 0.72;
/** Points the flower's outline is drawn through. */
export const OUTLINE_POINTS = 384;

/**
 * Where things sit, in output pixels. The flower turns about `centre`, `radius` from it at its
 * furthest. The plot's axes cross at `axis`, the time axis runs on to `axisEnd`, and its trace
 * scrolls right `speed` pixels a frame. The grid lines up with the axes.
 */
export const LAYOUT = {
  centre: [510, 540],
  radius: 330,
  axis: [960, 540],
  axisEnd: 1860,
  axisReach: 400,
  speed: 6,
  grid: 90,
} as const;

/** Stroke widths and dot radii, in output pixels. */
export const STROKE = {
  grid: 4,
  axis: 6,
  tick: 26,
  ring: 5,
  arm: 5,
  joint: 9,
  origin: 12,
  trailHead: 16,
  trailTail: 6,
  wave: 12,
  part: 6,
  dash: 5,
  dashOn: 18,
  dashOff: 14,
  tip: 15,
  rim: 6,
} as const;

/** Swatches that follow the day, in the order the shader indexes them. */
export const SWATCHES = ["ground", "grid", "petals", "area", "light"] as const;
export type Swatch = (typeof SWATCHES)[number];
export type Phase = Readonly<Record<Swatch, Hex>>;

/** Noon, dusk, night and dawn, a quarter of the loop apart. */
export const PHASES: readonly Phase[] = [
  {
    ground: "#3a6fe0",
    grid: "#4b80e8",
    petals: "#34c27a",
    area: "#64a3f0",
    light: "#f6c945",
  },
  {
    ground: "#23306e",
    grid: "#2f3e86",
    petals: "#2a958a",
    area: "#3e5fc0",
    light: "#f3c84a",
  },
  {
    ground: "#0f1638",
    grid: "#18224f",
    petals: "#1f6f78",
    area: "#1f2e6c",
    light: "#ffd75e",
  },
  {
    ground: "#2d4f9e",
    grid: "#3a5fb0",
    petals: "#2fae86",
    area: "#4fb6c8",
    light: "#f8d95a",
  },
];

/** Colours that hold through the day. */
export const INK: Hex = "#0b1024";
export const WHITE: Hex = "#ffffff";
export const RED: Hex = "#e0453a";
export const MINT: Hex = "#9fe8c8";
export const GREEN: Hex = "#3cbf7a";
export const SKY: Hex = "#5f9be8";
