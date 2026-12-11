/** The items, starting `by` places in and wrapping around. */
export const rotate = <T>(items: readonly T[], by: number): T[] => [
  ...items.slice(by % items.length),
  ...items.slice(0, by % items.length),
];

/**
 * The round each of `count` repetitions runs in, spread evenly over `rounds` rounds and always
 * starting in round 0: 3 repetitions over 6 rounds run in rounds 0, 2 and 4.
 */
export const roundsFor = (count: number, rounds: number): number[] =>
  Array.from({ length: count }, (_, repetition) => Math.floor((repetition * rounds) / count));
