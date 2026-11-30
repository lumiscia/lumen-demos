import { feedOverlay } from "./components/feed-overlay.js";
import { reelsOverlay } from "./components/reels-overlay.js";
import { youtubeOverlay } from "./components/youtube-overlay.js";
import type { Raster } from "./lib/draw.js";
import type { Window } from "./lib/window.js";

/** A cut's own type and chrome over its window, coming in from frame `enter`. */
export type Overlay = (window: Window, enter: number) => Raster;

/** One platform's cut of the source clip. */
export interface Cut {
  /** Shown on the ground under the window. */
  readonly label: string;
  readonly window: Window;
  /** Source pixel the crop keeps centred, as far as the clip's edges allow. */
  readonly focus: readonly [number, number];
  readonly saturation: number;
  readonly lightness: number;
  /** Frames this cut trails the first one by, leaving full frame and coming back. */
  readonly lag: number;
  readonly overlay: Overlay;
}

const REELS: Cut = {
  label: "9:16  reels",
  window: { x: 96, y: 130, w: 461, h: 820, radius: 22 },
  focus: [640, 360],
  saturation: 1.25,
  lightness: 0,
  lag: 0,
  overlay: reelsOverlay,
};

const FEED: Cut = {
  label: "1:1  feed",
  window: { x: 605, y: 305, w: 470, h: 470, radius: 18 },
  focus: [640, 360],
  saturation: 0.45,
  lightness: 0.04,
  lag: 4,
  overlay: feedOverlay,
};

const YOUTUBE: Cut = {
  label: "16:9  youtube",
  window: { x: 1123, y: 343, w: 700, h: 394, radius: 14 },
  focus: [640, 360],
  saturation: 1,
  lightness: 0,
  lag: 8,
  overlay: youtubeOverlay,
};

/** The cuts in the order they leave full frame. */
export const CUTS: readonly Cut[] = [REELS, FEED, YOUTUBE];
