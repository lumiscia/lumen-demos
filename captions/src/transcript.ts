import { CLIP_OFFSET, FPS } from "./theme.js";

/** A spoken word and the film frame it starts on. */
export interface Word {
  readonly text: string;
  readonly at: number;
  /** The payoff word: its own accent and a larger size. */
  readonly emphasis?: boolean;
}

/** The words shown together; a punch-in zooms the footage for the whole chunk. */
export interface Chunk {
  readonly words: readonly Word[];
  readonly punch?: boolean;
}

export interface Transcript {
  readonly chunks: readonly Chunk[];
  /** The frame the last chunk leaves on. */
  readonly end: number;
}

/** A word from its start in seconds of the source clip, as Whisper times it. */
const w = (text: string, start: number, emphasis = false): Word => ({
  text,
  at: Math.round((start - CLIP_OFFSET) * FPS),
  emphasis,
});

/** "I hiked this trail every single day for a year, and day 300 changed everything." */
export const TRANSCRIPT: Transcript = {
  chunks: [
    { words: [w("i", 1.2), w("hiked", 1.3)] },
    { words: [w("this", 1.58), w("trail", 1.78)] },
    { words: [w("every", 2.08), w("single", 2.68), w("day", 3.0)], punch: true },
    { words: [w("for", 3.36), w("a", 3.66), w("year", 3.86)] },
    { words: [w("and", 4.18), w("day", 5.22)] },
    { words: [w("300", 5.48)], punch: true },
    { words: [w("changed", 7.14)] },
    { words: [w("everything", 7.45, true)], punch: true },
  ],
  end: 232,
};

/** The frame a chunk leaves on: when the next one starts, or the transcript's end. */
export const chunkEnd = (index: number): number =>
  TRANSCRIPT.chunks[index + 1]?.words[0]?.at ?? TRANSCRIPT.end;
