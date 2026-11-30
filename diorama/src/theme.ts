import type { Hex } from "./lib/colour.js";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
/** One loop: a whole day, and a third of a turn of the island, after which it is back where it began. */
export const FRAMES = 240;

/** Output pixels to one pixel of the art, and the art's size. */
export const PIXEL = 12;
export const ART_W = W / PIXEL;
export const ART_H = H / PIXEL;

/** Every surface of the island, by the material id it is drawn with. 0 is the sky. */
export const MATERIALS = [
  "sky",
  "grass",
  "turf",
  "soil",
  "rock",
  "deep",
  "stone",
  "roof",
  "window",
  "pine",
  "trunk",
  "boulder",
  "water",
  "fall",
  "brass",
  "door",
] as const;
export type Material = Exclude<(typeof MATERIALS)[number], "sky">;
export const materialId = (material: Material): number => MATERIALS.indexOf(material);

/** A material's three tones: in shadow, half lit and full in the light. */
export type Ramp = readonly [Hex, Hex, Hex];

/** The island by day. Every other time of day is graded from it. */
export const DAY: Readonly<Record<Material, Ramp>> = {
  grass: ["#177a5c", "#2aa860", "#7fdc8f"],
  turf: ["#105a4c", "#1b8657", "#3fb26c"],
  soil: ["#1f4a5c", "#2c6a78", "#4b9696"],
  rock: ["#272c6c", "#384592", "#5869b6"],
  deep: ["#1e1a55", "#2c2775", "#463f9c"],
  stone: ["#7182bd", "#a9bfe0", "#dcecf2"],
  roof: ["#781a24", "#b0232b", "#d93b3c"],
  window: ["#1d3a66", "#1d3a66", "#1d3a66"],
  pine: ["#0e5a4d", "#178a5b", "#47bc6d"],
  trunk: ["#3b2c5e", "#56427e", "#71609e"],
  boulder: ["#4b5793", "#6f7fbd", "#a1b3e0"],
  water: ["#1f5fc4", "#2f8fe2", "#6fd0f2"],
  fall: ["#3f8fe0", "#72cdf2", "#c3f1f6"],
  brass: ["#8a7022", "#c4a038", "#ecc95e"],
  door: ["#2a2050", "#3c2f6c", "#4f4088"],
};

/**
 * How far each material follows the hour's grade, so the roof stays red, the brass brass and the
 * pale stone never takes enough of the dusk's brass to turn beige.
 */
export const HUE_WEIGHT: Readonly<Partial<Record<Material, number>>> = {
  roof: 0.35,
  stone: 0.3,
  brass: 0,
  window: 0,
};

/**
 * How a time of day recolours the island: every tone's hue is turned `amount` of the way toward
 * `tint`'s, lit tones toward `light` and shadowed ones toward `shade`, with their lightness
 * scaled by `lightness` and their chroma by `chroma`.
 */
export interface Grade {
  readonly tint: Hex;
  readonly amount: number;
  readonly chroma: number;
  readonly light: Hex;
  readonly lit: number;
  readonly shade: Hex;
  readonly shaded: number;
  readonly lightness: number;
}

/** A time of day: how it grades the island, and the colours of the sky around it. */
export interface Hour {
  readonly name: string;
  readonly grade: Grade;
  /** The sky's bands, top to bottom. */
  readonly sky: readonly [Hex, Hex, Hex, Hex];
  readonly window: Hex;
  readonly sun: Hex;
  readonly moon: Hex;
  readonly star: Hex;
  /** The line round the island's silhouette. */
  readonly ink: Hex;
  readonly sparkle: Hex;
}

/** The day from noon at frame 0, in order, each a quarter of the loop on from the last. */
export const HOURS: readonly Hour[] = [
  {
    name: "day",
    grade: {
      tint: "#2aa860",
      amount: 0,
      chroma: 1,
      light: "#7fdc8f",
      lit: 0,
      shade: "#177a5c",
      shaded: 0,
      lightness: 1,
    },
    sky: ["#2c6cd8", "#3a87e6", "#53a8f0", "#86d3f2"],
    window: "#1d3a66",
    sun: "#f5e27c",
    moon: "#d6f2ea",
    star: "#cfe6f6",
    ink: "#0f2a5c",
    sparkle: "#d4f8f4",
  },
  {
    name: "dusk",
    grade: {
      tint: "#6a3fc0",
      amount: 0.28,
      chroma: 1,
      light: "#e6b844",
      lit: 0.25,
      shade: "#3a1f8a",
      shaded: 0.5,
      lightness: 0.8,
    },
    sky: ["#1d1a64", "#2e248a", "#45299c", "#6034a8"],
    window: "#eccb5c",
    sun: "#e2b03c",
    moon: "#c8e6ee",
    star: "#cfe0f6",
    ink: "#120d44",
    sparkle: "#f0d27a",
  },
  {
    name: "night",
    grade: {
      tint: "#2236c0",
      amount: 0.55,
      chroma: 0.85,
      light: "#7fa8f0",
      lit: 0.3,
      shade: "#0d1150",
      shaded: 0.5,
      lightness: 0.52,
    },
    sky: ["#0a0f45", "#111b68", "#18288c", "#2236aa"],
    window: "#f3d862",
    sun: "#e9c45a",
    moon: "#d8f0ec",
    star: "#d4e8f8",
    ink: "#060a30",
    sparkle: "#9fc0f6",
  },
  {
    name: "dawn",
    grade: {
      tint: "#5a6ad8",
      amount: 0.2,
      chroma: 1,
      light: "#b4f0cf",
      lit: 0.35,
      shade: "#26468a",
      shaded: 0.35,
      lightness: 0.9,
    },
    sky: ["#2a46ac", "#3170c4", "#3aa6c6", "#86e2c4"],
    window: "#e2cc62",
    sun: "#f0dc80",
    moon: "#d6f2ea",
    star: "#cfe6f6",
    ink: "#10305e",
    sparkle: "#d8faf0",
  },
];
