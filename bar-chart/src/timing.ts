export const FPS = 30;
/** One loop and one day: noon at frame 0, dusk at 60, night at 120, dawn at 180. */
export const DAY = 240;
/** Frames between beats; each beat brings the next phase of the day and the next data set. */
export const BEAT = 60;

/**
 * Frames a bar takes to spring to its new slot, the delay per slot to the right it lands in, and
 * how far its height lags its slide.
 */
export const MOVE = { frames: 40, stagger: 2.5, heightLag: 2 } as const;

/** Frames the next phase takes to sweep in, ending the frame before its beat. */
export const WIPE = 18;
