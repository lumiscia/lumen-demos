import { filmFrame } from "./clip.js";
import { CAPTIONS_END } from "./timing.js";

/** A spoken word and its Whisper start, in seconds of the clip. */
export interface SpokenWord {
  readonly text: string;
  readonly start: number;
  /** The payoff word: its own accent and a larger size. */
  readonly emphasis?: boolean;
}

/** Words shown together; a punch-in zooms the footage for the whole chunk. */
export interface SpokenChunk {
  readonly words: readonly [SpokenWord, ...SpokenWord[]];
  readonly punch?: boolean;
}

const word = (text: string, start: number, emphasis = false): SpokenWord => ({
  text,
  start,
  emphasis,
});

/** "I hiked this trail every single day for a year, and day 300 changed everything." */
export const TRANSCRIPT: readonly SpokenChunk[] = [
  { words: [word("i", 1.2), word("hiked", 1.3)] },
  { words: [word("this", 1.58), word("trail", 1.78)] },
  { words: [word("every", 2.08), word("single", 2.68), word("day", 3.0)], punch: true },
  { words: [word("for", 3.36), word("a", 3.66), word("year", 3.86)] },
  { words: [word("and", 4.18), word("day", 5.22)] },
  { words: [word("300", 5.48)], punch: true },
  { words: [word("changed", 7.14)] },
  { words: [word("everything", 7.45, true)], punch: true },
];

/** A word in film frames: it is being said from `start` until `end`. */
export interface CaptionWord {
  readonly text: string;
  readonly start: number;
  readonly end: number;
  readonly emphasis: boolean;
}

/** A chunk in film frames: on screen from its first word until the next chunk starts. */
export interface CaptionChunk {
  readonly words: readonly CaptionWord[];
  readonly start: number;
  readonly end: number;
  readonly punch: boolean;
}

function timeChunk(chunk: SpokenChunk, end: number): CaptionChunk {
  return {
    words: chunk.words.map((spoken, i) => {
      const next = chunk.words[i + 1];
      return {
        text: spoken.text,
        start: filmFrame(spoken.start),
        end: next ? filmFrame(next.start) : end,
        emphasis: spoken.emphasis ?? false,
      };
    }),
    start: filmFrame(chunk.words[0].start),
    end,
    punch: chunk.punch ?? false,
  };
}

/** The transcript in film frames, each chunk ending where the next begins. */
export const CHUNKS: readonly CaptionChunk[] = TRANSCRIPT.map((chunk, i) => {
  const next = TRANSCRIPT[i + 1];
  return timeChunk(chunk, next ? filmFrame(next.words[0].start) : CAPTIONS_END);
});
