import type { Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;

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
export const WHITE: Hex = "#ffffff";
export const RED: Hex = "#e0453a";
export const MINT: Hex = "#9fe8c8";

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
  marker: 15,
  rim: 6,
} as const;
