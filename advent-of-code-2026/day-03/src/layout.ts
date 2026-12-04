import { SIZE, type Cell } from "./puzzle.js";
import { H, W } from "./theme.js";

export type Point = readonly [number, number, number];

/** A cell's centre on the ground, one unit to a cell, with the map centred on the origin. */
export const ground = ({ row, column }: Cell): readonly [number, number] => [
  column - (SIZE - 1) / 2,
  row - (SIZE - 1) / 2,
];

/** The snowfield: a broad hilltop, squashed front to back, that falls away as the cube of the distance out. */
export const HILL = { radius: 15, drop: 5.2, depth: 0.82, top: -0.01 } as const;
export const hillHeight = (x: number, z: number): number =>
  HILL.top - HILL.drop * (Math.hypot(x, z / HILL.depth) / HILL.radius) ** 3;

/** The camera: level, looking down on the map from the front. */
export const VIEW = { distance: 21.6, elevation: 47, fov: 30, target: [0, 0, -1.5] } as const;

/** The crest of the snowfield on screen, as a fraction of the height; the sky is above it. */
export const CREST = 0.235;

export const TITLE_Y = 150;
export const HEADER_Y = 120;
export const CAPTION = { y: H - 330, size: 66, leading: 88 } as const;
export const TAG_POSE = { x: W / 2, top: 196 } as const;
