import { BARS } from "./theme.js";

/**
 * Each bar's value as a share of the tallest, one set per beat, bars in the order of `BARS`. The
 * chart ranks the bars shortest to tallest left to right, so every new set re-sorts them.
 */
export const SETS: readonly (readonly number[])[] = [
  [0.66, 0.42, 0.97, 0.3, 0.8, 0.5, 0.2],
  [0.58, 0.34, 0.84, 0.24, 0.93, 0.46, 0.7],
  [0.44, 0.99, 0.78, 0.28, 0.7, 0.36, 0.58],
  [0.4, 0.64, 0.22, 0.34, 0.9, 0.8, 0.52],
];

/** Each bar's slot from the left in every set. */
export const SLOTS: readonly (readonly number[])[] = SETS.map((values) => {
  if (values.length !== BARS.length || new Set(values).size !== values.length) {
    throw new Error("Every set needs a different value for each bar.");
  }
  const ranked = [...values].sort((a, b) => a - b);
  return values.map((value) => ranked.indexOf(value));
});
