import { FPS } from "./timing.js";

/** The talking-head clip with its voice, read by path from the package root. */
export const CLIP = {
  source: "media/veo-trail.mp4",
  width: 720,
  height: 1280,
  fps: 24,
  /** Source frames skipped, so the first word lands early and the reaction plays out. */
  lead: 24,
  /** Her face in source pixels, which the punch-ins zoom toward. */
  face: [360, 450],
} as const;

/** Seconds into the clip that film frame 0 shows. */
export const CLIP_OFFSET = CLIP.lead / CLIP.fps;

/** The film frame showing the clip at `seconds`. */
export const filmFrame = (seconds: number): number => Math.round((seconds - CLIP_OFFSET) * FPS);
