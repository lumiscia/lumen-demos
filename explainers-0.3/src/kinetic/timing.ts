export const timing = {
  fps: 30,
  durationSeconds: 12,
  frames: 360,
  poster: 250,
} as const;

/** Frames where one movement hands its energy to the next. */
export const beats = {
  splash: 13,
  swap: 36,
  waveStop: 62,
  surge: 86,
  follow: 102,
  feelingStop: 126,
  gather: 160,
  dash: 180,
  round: 200,
  goStop: 230,
  spin: 266,
  collapse: 294,
  open: 306,
} as const;

export const stage = {
  center: [960, 540],
  /** Top of the ink baseline that every word in the first movement stands on. */
  line: 733,
  stop: 24,
} as const;
