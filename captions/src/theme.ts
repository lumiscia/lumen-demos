export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

export const WHITE: Hex = "#FFFFFF";
export const INK: Hex = "#0E0F12";
export const CLEAR: Hex = "#00000000";
/** The pill behind the word being said. */
export const ACCENT: Hex = "#16C964";
/** The pill behind the payoff word. */
export const HOT: Hex = "#FF4A3D";

export const CAPTION_FONT = "Bricolage Grotesque";
export const FAMILIES: readonly string[] = [CAPTION_FONT];

/** The talking-head clip with its voice, read by path from the package root. */
export const CLIP = {
  source: "output/footage/veo-trail.mp4",
  width: 720,
  height: 1280,
  fps: 24,
  /** Source frames skipped, so the first word lands early and the reaction plays out. */
  lead: 24,
} as const;

/** Seconds into the clip that film frame 0 shows. */
export const CLIP_OFFSET = CLIP.lead / CLIP.fps;
