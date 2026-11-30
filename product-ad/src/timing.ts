export const FPS = 30;
export const FRAMES = 240;

/** One ad's cue sheet, in the template's frames. */
export const CUE = {
  hook: 6,
  card: 40,
  sticker: 54,
  rating: 78,
  cta: 150,
  tap: 176,
  out: 210,
  /** The clip dissolves from here into its own opening so the loop has no cut. */
  dissolve: 231,
} as const;
