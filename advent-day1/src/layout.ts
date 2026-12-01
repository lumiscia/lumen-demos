import { INPUT, RANKED, TALLY, WINNERS } from "./puzzle.js";
import { W } from "./theme.js";

/** A crate's front face is `size` square; its top and side run back by `depth`. */
export const CRATE = { size: 84, depth: [16, -12] as const, label: 34 } as const;

/**
 * The pile the crates fall into during the intro: rows of 6, 5, 4, 3, 2 and 1 from the floor up,
 * filled in input order, each crate a little off true.
 */
export const PILE = { centre: 1450, base: 960, pitch: 94, rise: 76, scale: 0.9 } as const;

/** A repeatable spread of numbers in [0, 1). */
export const spread = (i: number, salt: number): number => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function pilePose(i: number): { x: number; y: number; rotation: number } {
  let row = 0;
  let first = 0;
  while (first + (6 - row) <= i) {
    first += 6 - row;
    row += 1;
  }
  const across = 6 - row;
  return {
    x: PILE.centre + (i - first - (across - 1) / 2) * PILE.pitch + (spread(i, 7) - 0.5) * 14,
    y: PILE.base - row * PILE.rise,
    rotation: (spread(i, 8) - 0.5) * 14,
  };
}

/** The shelf the input is laid out on, its crates drawn at `scale`. */
export const SHELF = { y: 300, pitch: 82, scale: 0.62 } as const;
export const shelfX = (i: number): number => W / 2 + (i - (INPUT.length - 1) / 2) * SHELF.pitch;

/** The stacks stand on `base`, `pitch` apart. */
export const STACKS = { base: 950, pitch: 230 } as const;
const slotX = (slot: number): number => W / 2 + (slot - (TALLY.length - 1) / 2) * STACKS.pitch;
/** A stack's place while it is counted, smallest ID first, and once ranked, tallest first. */
export const countedX = (id: number): number => slotX(TALLY.findIndex((entry) => entry.id === id));
export const rankedX = (id: number): number => slotX(RANKED.indexOf(id));

/**
 * The box the three winners measure out, drawn in isometric projection from its nearest bottom
 * corner `origin`, `unit` pixels to one, with the first winner running up to the right, the second
 * up to the left and the third straight up.
 */
const UNIT = 5.2;
const [a, b] = WINNERS.map((id) => id * UNIT) as [number, number];
export const BOX = {
  unit: UNIT,
  origin: [1360 - (a - b) * 0.433, 1000] as const,
} as const;

/** The multiplication, in a monospaced font so each character's place is known. */
export const EQUATION = { y: 190, size: 96, advance: 0.6 } as const;
