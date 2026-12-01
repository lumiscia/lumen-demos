/** The puzzle's public example input: container IDs in the order they are read. */
export const INPUT: readonly number[] = [
  57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76,
];

/** How many of `id` come before position `i` in the input. */
export const before = (id: number, i: number): number =>
  INPUT.slice(0, i).filter((other) => other === id).length;

export const countOf = (id: number): number => before(id, INPUT.length);

/** Every distinct ID, smallest first. */
export const IDS: readonly number[] = [...new Set(INPUT)].sort((a, b) => a - b);

/** Every distinct ID, most frequent first. */
export const RANKED: readonly number[] = [...IDS].sort((a, b) => countOf(b) - countOf(a));

/** The places on the podium, for indexing the three winners and everything sized to them. */
export const PLACES = [0, 1, 2] as const;
export type Place = (typeof PLACES)[number];

const [first, second, third] = RANKED;
if (first === undefined || second === undefined || third === undefined) {
  throw new Error("The input needs at least three distinct IDs.");
}

/** The three IDs that appear most often, most frequent first. */
export const WINNERS: readonly [number, number, number] = [first, second, third];

export const ANSWER = first * second * third;

if (ANSWER !== 186276) {
  throw new Error(`Expected the example's answer to be 186276, got ${ANSWER}.`);
}
