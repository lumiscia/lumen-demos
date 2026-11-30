export const FPS = 30;
export const FRAMES = 240;

/** Frames a sheet takes to slide up over the one before. */
export const SLIDE = 18;

/** When each beat's sheet starts sliding in. The first is already up, its entrance running from before frame 0. */
export const DISTANCE_AT = -15;
export const STREAK_AT = 56;
export const ROUTE_AT = 116;
export const SHARE_AT = 168;

/** When the share card leaves and the first beat comes back in under it, so the last frame runs into the first. */
export const EXIT_AT = 212;
export const LOOP_AT = DISTANCE_AT + FRAMES;
