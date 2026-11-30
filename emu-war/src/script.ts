/** A word of the voice-over and the frame it lands on. */
export interface Word {
  readonly text: string;
  readonly at: number;
}

/**
 * "In 1932, Australia went to war with emus. The army sent soldiers with two machine guns. The
 * emus scattered every time. The army withdrew. The emus won." Timed at a brisk narrator's pace.
 */
export const WORDS: readonly Word[] = [
  { text: "In", at: 4 },
  { text: "1932,", at: 10 },
  { text: "Australia", at: 31 },
  { text: "went", at: 47 },
  { text: "to", at: 55 },
  { text: "war", at: 60 },
  { text: "with", at: 70 },
  { text: "emus.", at: 77 },
  { text: "The", at: 100 },
  { text: "army", at: 105 },
  { text: "sent", at: 114 },
  { text: "soldiers", at: 122 },
  { text: "with", at: 136 },
  { text: "two", at: 142 },
  { text: "machine", at: 151 },
  { text: "guns.", at: 162 },
  { text: "The", at: 186 },
  { text: "emus", at: 191 },
  { text: "scattered", at: 201 },
  { text: "every", at: 216 },
  { text: "time.", at: 226 },
  { text: "The", at: 252 },
  { text: "army", at: 257 },
  { text: "withdrew.", at: 266 },
  { text: "The", at: 296 },
  { text: "emus", at: 301 },
  { text: "won.", at: 312 },
];

/** The shots, cut on the sentences, and the film's end. */
export const CUTS = { flock: 0, army: 96, scatter: 182, retreat: 246, end: 360 } as const;

/** The last word stays up until here. */
const LAST_WORD_OFF = 356;
/** The last word of a sentence stays up at most this long before the next sentence starts. */
const SENTENCE_HOLD = 18;

/** A word as the caption shows it, without its punctuation. */
export const spoken = (word: Word): string => word.text.replace(/[.,]$/, "");

/** The frame a word leaves on: the next word, or a beat after a sentence ends. */
export function wordEnd(index: number): number {
  const word = WORDS[index]!;
  const next = WORDS[index + 1]?.at;
  if (next === undefined) return LAST_WORD_OFF;
  return word.text.endsWith(".") ? Math.min(next, word.at + SENTENCE_HOLD) : next;
}

/** The frame the first `text` is said on. */
export function cue(text: string): number {
  const word = WORDS.find((w) => spoken(w) === text);
  if (!word) throw new Error(`"${text}" isn't in the script`);
  return word.at;
}
