import { HOPS, RESTART, TOTAL, type Hop } from "./puzzle.js";

export const FPS = 60;

/** Frames before the first letter is read. */
const OPENING = 70;
/** Frames a letter is shown before its hop, and the pause after the robot lands. */
const READ = 34;
const REST = 18;

/** One jump: it leaves waypoint `from` on frame `at` and comes down on `to` on frame `land`. */
export interface Jump {
  readonly from: number;
  readonly to: number;
  readonly at: number;
  readonly frames: number;
  readonly land: number;
  /** How far above its start the jump rises, in world units. */
  readonly height: number;
}

/** A letter's hop on the cue sheet: its jump, and the frame the letter is read on. */
export interface Cue extends Hop, Jump {
  readonly read: number;
}

function schedule(): Cue[] {
  const cues: Cue[] = [];
  let read = OPENING;
  for (const hop of HOPS) {
    const at = read + READ;
    const frames = 26 + hop.distance * 9;
    const land = at + frames;
    cues.push({ ...hop, read, at, frames, land, height: 0.9 + hop.distance * 0.2 });
    read = land + REST;
  }
  return cues;
}

export const CUES: readonly Cue[] = schedule();

/** The frame the program has run. */
export const DONE = Math.max(...CUES.map((cue) => cue.land));

const ENCORE_AT = DONE + 138;
const ENCORE_FRAMES = 64;

/** The somersault to the next red, which starts the loop over: the film's last jump. */
export const ENCORE: Jump = {
  from: TOTAL,
  to: RESTART,
  at: ENCORE_AT,
  frames: ENCORE_FRAMES,
  land: ENCORE_AT + ENCORE_FRAMES,
  height: 1.75,
};

export const JUMPS: readonly Jump[] = [...CUES, ENCORE];

/** One loop; the robot has settled on the next red by its end. */
export const FRAMES = ENCORE.land + 40;
