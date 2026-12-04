import { BIGGEST } from "./puzzle.js";
import { CUES, SECONDS, VOICE } from "./voice.js";

export const FPS = 60;

export const at = (seconds: number): number => Math.round(seconds * FPS);

export const FRAMES = at(SECONDS);
const VOICE_END = at(VOICE.seconds);

export const CUE = {
  forest: at(CUES.forest),
  map: at(CUES.map),
  count: at(CUES.count),
  corners: at(CUES.corners),
  five: at(CUES.five),
  small: at(CUES.small),
  big: at(CUES.big),
} as const;

/** The large title is up from the first frame, and clears as the map is explained. */
export const TITLE = { in: -18, out: CUE.map - 18 } as const;

/** The trees drop in while the title is up, the last landing before the map is explained. */
export const DROP = { first: -12, last: CUE.map - 62, frames: 26 } as const;
export const drops = (i: number, count: number): number =>
  Math.round(DROP.first + ((DROP.last - DROP.first) * i) / (count - 1));

/** One square is dotted out as an example, and its corner trees hop in turn. */
export const SAMPLE = { at: CUE.count + 18, frames: 60 } as const;
export const CORNER_HOP = { at: CUE.corners, step: 16, frames: 26 } as const;

/** Frames a small square's lights, and the biggest one's, take to run round it. */
const RUN = { small: 24, big: 42 } as const;

/** How far apart the squares' counts are: they climb evenly to the biggest on its cue. */
const STEP = 27;
/** The frame square `k` is fully lit and counted. */
export const counted = (k: number): number => CUE.five - (BIGGEST - k) * STEP;
/** The frame square `k`'s lights start running round it. */
export const runs = (k: number): number => counted(k) - runFrames(k);
export const runFrames = (k: number): number => (k === BIGGEST ? RUN.big : RUN.small);

/** When square `k` shines again: the small ones in turn, then the biggest. */
const RECAP_STEP = 11;
export const shines = (k: number): number => (k === BIGGEST ? CUE.big : CUE.small + k * RECAP_STEP);

/** The tag swings in when the counting is explained, and grows once the voice ends. */
export const TAG = { in: CUE.count - 4, grow: VOICE_END + 6 } as const;
