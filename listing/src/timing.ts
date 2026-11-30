export const FPS = 30;
export const FRAMES = 240;

/** Frames each soft wipe from one shot to the next takes. */
export const WIPE = 22;

/** When each part of the overlay comes and goes, in film frames. */
export const CUE = {
  status: 8,
  address: 12,
  rule: 16,
  city: 26,
  price: 84,
  stats: 96,
  listingOut: 150,
  scrim: 172,
  agent: 186,
  agentOut: 222,
} as const;
