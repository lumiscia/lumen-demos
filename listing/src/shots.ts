import type { AssetRef, Vec2 } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";

/** One shot of the walkthrough, eased over the frames it is on screen. */
export interface Shot {
  /** A 1920×1080, 30 fps clip, played from its first frame when the shot comes in. */
  readonly footage: AssetRef<string, "video">;
  /** The frame the shot starts wiping in on. */
  readonly start: number;
  /** The point the push-in scales about. */
  readonly pivot: Vec2;
  /** Scale on the shot's first and last frame. */
  readonly scale: readonly [number, number];
  /** Horizontal drift in pixels on its first and last frame. */
  readonly drift?: readonly [number, number];
  /** Stops of exposure added to a darker room. */
  readonly exposure?: number;
}

/** Garden, living room, kitchen and bedroom; the bedroom runs to the end of the film. */
export const SHOTS: readonly [Shot, ...Shot[]] = [
  {
    footage: assets["output/footage/exterior.mp4"],
    start: 0,
    pivot: [1380, 300],
    scale: [1.02, 1.1],
  },
  {
    footage: assets["output/footage/living.mp4"],
    start: 58,
    pivot: [960, 520],
    scale: [1.07, 1.1],
    drift: [36, -36],
    exposure: 0.3,
  },
  {
    footage: assets["output/footage/kitchen.mp4"],
    start: 112,
    pivot: [1060, 520],
    scale: [1, 1.08],
  },
  {
    footage: assets["output/footage/bedroom.mp4"],
    start: 166,
    pivot: [880, 470],
    scale: [1.03, 1.1],
    exposure: 0.25,
  },
];
