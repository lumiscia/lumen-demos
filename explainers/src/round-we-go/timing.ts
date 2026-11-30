export const duration = 360;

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
  /** Radius of the full stop. */
  stop: 24,
} as const;

/** Where the full stop lands at the end of each sentence. */
export const landings = {
  wave: [1590, stage.line - stage.stop],
  feeling: [1430, 794],
  go: [1178, 793],
} as const;

/** Frame the surging column under horizontal position `x` starts to rise. */
export function surgeAt(x: number): number {
  return beats.surge + (x / 80) * 0.75;
}
