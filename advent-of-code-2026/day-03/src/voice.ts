import { defineAssets } from "@lumiscia/lumen-shared";

export const SOUNDS = defineAssets({ "audio/voice-elevenlabs.wav": "audio" });

/**
 * The voiceover. To swap it, replace the file and set its length, cues and captions here: every beat of the
 * film is timed from these.
 */
export const VOICE = { source: SOUNDS["audio/voice-elevenlabs.wav"], seconds: 16.1 } as const;

/** When each phrase starts, in seconds. */
export const CUES = {
  forest: 2.72,
  map: 4.63,
  count: 7.2,
  corners: 9.08,
  five: 12.76,
  small: 13.71,
  big: 14.95,
} as const;

/** A spoken word, the second it starts, and its colour once said if it isn't white. */
export type Word = readonly [text: string, start: number, color?: "gold" | "green" | "ice"];

/** The captions: blocks of lines, shown a word at a time as each is spoken. */
export const CAPTIONS: readonly (readonly (readonly Word[])[])[] = [
  [
    [
      ["the", CUES.map],
      ["map", 4.78],
      ["is", 5.1],
      ["a", 5.45],
      ["grid", 5.62, "green"],
      ["of", 5.84, "green"],
      ["trees.", 6.08, "green"],
    ],
    [
      ["count", CUES.count],
      ["every", 7.63],
      ["square", 8.0, "gold"],
      ["that", 8.4],
      ["has", 8.66],
    ],
    [
      ["a", 8.9],
      ["tree", 9.05],
      ["at", 9.4],
      ["all", 9.74, "ice"],
      ["four", 10.0, "ice"],
      ["corners.", 10.42, "ice"],
    ],
  ],
  [
    [
      ["on", 11.47],
      ["the", 11.66],
      ["example,", 11.8],
      ["that's", 12.49],
      ["five:", CUES.five, "gold"],
    ],
    [
      ["four", CUES.small, "ice"],
      ["small", 14.0, "ice"],
      ["ones,", 14.27, "ice"],
    ],
    [
      ["and", 14.86],
      ["one", 15.1, "gold"],
      ["big", 15.4, "gold"],
      ["one.", 15.62, "gold"],
    ],
  ],
];

/** The film's length; it holds on the answer once the voice ends. */
export const SECONDS = VOICE.seconds + 1.4;
