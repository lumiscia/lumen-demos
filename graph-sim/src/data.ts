import type { Hex } from "./lib/colour.js";
import { MINT, RED, WHITE } from "./theme.js";

/** A circle of the chain, turning `freq` times per trace. */
interface Term {
  readonly freq: number;
  readonly radius: number;
}

/**
 * The flowers of noon, dusk, night and dawn: three, four, five and six petals with a loop
 * between each pair. Each is the fundamental, a petal term turning with it and a loop term
 * turning against it, and its terms are scaled so that it reaches as far as the others.
 */
const FLOWERS: readonly (readonly [Term, Term, Term])[] = [
  [
    { freq: 1, radius: 1 },
    { freq: 4, radius: 0.5 },
    { freq: -2, radius: 0.2 },
  ],
  [
    { freq: 1, radius: 1 },
    { freq: 5, radius: 0.45 },
    { freq: -3, radius: 0.15 },
  ],
  [
    { freq: 1, radius: 1 },
    { freq: 6, radius: 0.4 },
    { freq: -4, radius: 0.15 },
  ],
  [
    { freq: 1, radius: 1 },
    { freq: 7, radius: 0.36 },
    { freq: -5, radius: 0.13 },
  ],
];

/** The colour of the fundamental, the petal terms and the loop terms, on the chain and the plot. */
const ROLES: readonly [Hex, Hex, Hex] = [MINT, RED, WHITE];

/** A term as the chain and the plot draw it. Loop terms are too small to plot clearly. */
export interface Slot {
  readonly freq: number;
  readonly colour: Hex;
  readonly plotted: boolean;
}

/** Every term once, the fundamental first, in the order the chain links them. */
export const SLOTS: readonly Slot[] = FLOWERS.flatMap((flower) =>
  flower.map((term, role) => ({
    freq: term.freq,
    colour: ROLES[role] ?? WHITE,
    plotted: role < 2,
  })),
).filter((slot, i, all) => all.findIndex((other) => other.freq === slot.freq) === i);

/**
 * Each flower's radius for every slot, a flower after another, zero for the slots it doesn't use.
 * At its furthest every term points the same way, so a flower reaches the sum of its radii.
 */
export const RADII: readonly number[] = FLOWERS.flatMap((flower) => {
  const reach = flower.reduce((sum, term) => sum + term.radius, 0);
  return SLOTS.map((slot) => (flower.find((t) => t.freq === slot.freq)?.radius ?? 0) / reach);
});

/**
 * The phase of each slot that turns every flower a quarter turn, so a petal points straight up:
 * `e^{i(nθ + (1 - n)β)}` is `e^{iβ}` times the term at `θ - β`.
 */
export const PHASE_OFFSETS: readonly number[] = SLOTS.map(
  (slot) => ((1 - slot.freq) * Math.PI) / 2,
);
