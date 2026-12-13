import { assets } from "./assets.js";
import { FPS } from "./timing.js";

/** The talking-head clip with its voice. */
export const CLIP = {
  source: assets["media/veo-trail.mp4"],
  /** Seconds skipped, so the first word lands early and the reaction plays out. */
  lead: 1,
  /** Her face in source pixels, which the punch-ins zoom toward. */
  face: [360, 450],
} as const;

/** The film frame showing the clip at `seconds`. */
export const filmFrame = (seconds: number): number => Math.round((seconds - CLIP.lead) * FPS);
