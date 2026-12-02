import { HOPS, RESTART, END, type Hop } from "./puzzle.js";

export const FPS = 60;

/** Frames before the first letter is read. */
const OPENING = 70;
/** Frames a letter is shown before its hop, and the pause after the robot lands. */
const READ = 34;
const REST = 18;

/** One jump: it leaves waypoint `from` on frame `at` and comes down on `to` `frames` later. */
export interface Jump {
  readonly from: number;
  readonly to: number;
  readonly at: number;
  readonly frames: number;
  /** How far above its start the jump rises, in world units. */
  readonly height: number;
}

/** A letter's hop on the cue sheet: when it is read, and its jump. */
export interface Cue extends Jump {
  readonly hop: Hop;
  readonly read: number;
  readonly land: number;
}

function schedule(): Cue[] {
  const cues: Cue[] = [];
  let read = OPENING;
  for (const hop of HOPS) {
    const at = read + READ;
    const frames = 26 + hop.distance * 9;
    const land = at + frames;
    const height = 0.9 + hop.distance * 0.2;
    cues.push({ hop, from: hop.from, to: hop.to, read, at, frames, land, height });
    read = land + REST;
  }
  return cues;
}

export const CUES: readonly Cue[] = schedule();

/** The frame the program has run. */
export const DONE = Math.max(...CUES.map((cue) => cue.land));

/** The somersault to the next red, which starts the loop over: the film's last jump. */
export const ENCORE: Jump = { from: END, to: RESTART, at: DONE + 138, frames: 64, height: 1.75 };
export const HOME = ENCORE.at + ENCORE.frames;

export const JUMPS: readonly Jump[] = [...CUES, ENCORE];

/** One loop; the robot has settled on the next red by its end. */
export const FRAMES = HOME + 40;
