export const FPS = 30;
/** One loop and one day: noon at frame 0, dusk at 60, night at 120, dawn at 180. */
export const DAY = 240;
export const PHASE_FRAMES = DAY / 4;

/**
 * The share of a phase, centred halfway to the next, over which the flower morphs into the next
 * one, and over which the next phase's colours wipe across the frame.
 */
export const MORPH = 0.55;
export const WIPE = 0.4;

/** Times the tip runs round the flower in a loop. */
export const TRACES = 2;
/** Output pixels the plot scrolls right each frame. */
export const SCROLL = 6;
