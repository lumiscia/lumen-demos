import type { Hex } from "./lib/colour.js";
import { MINT, RED, WHITE } from "./theme.js";

/**
 * A flower drawn by three circles: the fundamental, a petal circle turning `petals + 1` times
 * as fast and a loop circle turning `petals - 1` times as fast the other way. Every frequency
 * is one more than a multiple of `petals`, which gives the flower its petals, with a loop
 * between each pair. Radii are relative to the fundamental's.
 */
interface Flower {
  readonly petals: number;
  readonly petalRadius: number;
  readonly loopRadius: number;
}

/** The flowers of noon, dusk, night and dawn. */
const FLOWERS: readonly Flower[] = [
  { petals: 3, petalRadius: 0.5, loopRadius: 0.2 },
  { petals: 4, petalRadius: 0.45, loopRadius: 0.15 },
  { petals: 5, petalRadius: 0.4, loopRadius: 0.15 },
  { petals: 6, petalRadius: 0.36, loopRadius: 0.13 },
];

/**
 * A circle of the chain, turning `freq` times per trace. The plot draws each plotted circle's
 * share of the height; loop circles are too small to plot clearly.
 */
export interface Term {
  readonly freq: number;
  readonly colour: Hex;
  readonly plotted: boolean;
}

/** Every circle once, in the order the chain links them: the fundamental, then each flower's. */
export const TERMS: readonly Term[] = [
  { freq: 1, colour: MINT, plotted: true },
  ...FLOWERS.flatMap((flower): Term[] => [
    { freq: 1 + flower.petals, colour: RED, plotted: true },
    { freq: 1 - flower.petals, colour: WHITE, plotted: false },
  ]),
];

/**
 * Each flower's radius for every term, a flower after another, zero for the terms it doesn't
 * use. At its furthest every circle points the same way, so the radii are scaled for each flower
 * to reach 1.
 */
export const RADII: readonly number[] = FLOWERS.flatMap((flower) => {
  const radius = new Map([
    [1, 1],
    [1 + flower.petals, flower.petalRadius],
    [1 - flower.petals, flower.loopRadius],
  ]);
  const reach = 1 + flower.petalRadius + flower.loopRadius;
  return TERMS.map((term) => (radius.get(term.freq) ?? 0) / reach);
});

/**
 * The phase of each term that turns every flower a quarter turn, so a petal points straight up:
 * `e^{i(nθ + (1 - n)β)}` is `e^{iβ}` times the term at `θ - β`.
 */
export const PHASE_OFFSETS: readonly number[] = TERMS.map(
  (term) => ((1 - term.freq) * Math.PI) / 2,
);
