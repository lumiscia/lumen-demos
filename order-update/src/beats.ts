export const FPS = 30;
/** One loop: the last frame leads straight back into the first. */
export const FRAMES = 240;

/** The courier rides in from the first frame and out from `LEAVE_AT`. */
export const ENTER_AT = 0;
export const LEAVE_AT = 186;

export const MESSAGE_AT = 8;
export const PROGRESS_AT = 34;
export const ETA_AT = 112;
/** Everything written lifts away from here. */
export const OUT_AT = 192;

/** The street scrolls this far in total, easing in after the courier arrives and out as it leaves. */
export const SCROLL = 2160;
export const SCROLL_AT = 8;
export const SCROLL_LEN = 196;
