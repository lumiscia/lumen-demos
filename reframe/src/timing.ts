export const FPS = 30;
export const FRAMES = 240;

/** The cuts leave full frame for their windows, then come back to it for the loop. */
export const SPLIT = { start: 18, frames: 42 } as const;
export const JOIN = { start: 200, frames: 32 } as const;

/** When the first cut's overlays come in, and when every cut's go. */
export const OVERLAYS = { show: 62, hide: 190 } as const;

/** The source chip clears as the cuts split and returns as they join. */
export const CHIP = { hide: SPLIT.start, show: JOIN.start + 26 } as const;
