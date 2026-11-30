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

/** The last word stays up until here. */
export const SCRIPT_END = 356;

/** The frame a word leaves on: the next word, or a beat after a sentence ends. */
export function wordEnd(index: number): number {
  const word = WORDS[index]!;
  const next = WORDS[index + 1]?.at;
  if (next === undefined) return SCRIPT_END;
  return word.text.endsWith(".") ? Math.min(next, word.at + 18) : next;
}

/** The shots, cut on the sentences. */
export const CUTS = { emus: 0, army: 96, scatter: 182, retreat: 246, end: 360 } as const;
