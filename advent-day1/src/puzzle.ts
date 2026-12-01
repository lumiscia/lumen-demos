/** The puzzle's public example input: container IDs in the order they are read. */
export const INPUT: readonly number[] = [
  57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76,
];

/** Every distinct ID, smallest first, and how often it appears. */
export const TALLY: readonly { readonly id: number; readonly count: number }[] = [...new Set(INPUT)]
  .sort((a, b) => a - b)
  .map((id) => ({ id, count: INPUT.filter((other) => other === id).length }));

/** The three IDs that appear most often, most frequent first. */
export const WINNERS: readonly number[] = [...TALLY]
  .sort((a, b) => b.count - a.count)
  .slice(0, 3)
  .map((entry) => entry.id);

export const ANSWER = WINNERS.reduce((product, id) => product * id, 1);

if (ANSWER !== 186276) {
  throw new Error(`Expected the example's answer to be 186276, got ${ANSWER}.`);
}
