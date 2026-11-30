import { RUN } from "./lib/marble/run.js";

export type ShotName =
  | "open"
  | "dashes"
  | "orbits"
  | "bounce"
  | "morph"
  | "snake"
  | "truchet"
  | "twist"
  | "pile"
  | "rosette"
  | "cloth"
  | "contours"
  | "islands"
  | "overprint"
  | "wave"
  | "smear"
  | "burst"
  | "spin"
  | "marble"
  | "end";

/** A cut: the shot, the film frame it starts on, its length, and the shot frame it opens on. */
export interface Cut {
  readonly shot: ShotName;
  readonly start: number;
  readonly length: number;
  readonly from: number;
}

const CUTS: readonly (readonly [shot: ShotName, length: number, from?: number])[] = [
  ["open", 98],
  // First burst.
  ["dashes", 40],
  ["orbits", 36],
  ["bounce", 54],
  ["morph", 42, 4],
  ["snake", 40],
  ["truchet", 36],
  ["twist", 34],
  ["pile", 100],
  // Second burst.
  ["rosette", 34, 96],
  ["cloth", 42],
  ["contours", 40],
  ["islands", 36],
  ["overprint", 44, 5],
  ["wave", 34],
  ["smear", 36],
  ["burst", 32],
  ["spin", 44],
  ["marble", RUN.length],
  // Recap: flashes, getting shorter.
  ["morph", 20, 22],
  ["truchet", 18, 50],
  ["contours", 16, 60],
  ["overprint", 15, 30],
  ["dashes", 13, 30],
  ["cloth", 12, 30],
  ["pile", 11, 70],
  ["orbits", 10, 60],
  ["wave", 9, 50],
  ["twist", 8, 60],
  ["islands", 7, 80],
  ["smear", 6, 34],
  ["spin", 6, 30],
  ["end", 400],
];

export const EDIT: readonly Cut[] = CUTS.map(([shot, length, from = 0], k) => ({
  shot,
  start: CUTS.slice(0, k).reduce((sum, [, previous]) => sum + previous, 0),
  length,
  from,
}));

export const FRAMES = EDIT.reduce((sum, cut) => sum + cut.length, 0);
