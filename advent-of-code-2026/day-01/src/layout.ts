import { spread } from "./lib/draw.js";
import { IDS, INPUT, RANKED } from "./puzzle.js";
import { W } from "./theme.js";

/** A crate's front face is `size` square; its top and side run back by `depth`. */
export const CRATE = { size: 84, depth: [16, -12] as const, label: 34 } as const;

/**
 * The pile the crates fall into during the intro: rows narrowing by one from the floor up, filled
 * in input order, each crate a little off true.
 */
export const PILE = { centre: 1450, base: 960, pitch: 94, rise: 76, scale: 0.9 } as const;

/** The fewest crates on the bottom row that let the rows above hold the whole input. */
const BOTTOM_ROW = Math.ceil((Math.sqrt(8 * INPUT.length + 1) - 1) / 2);

export function pilePose(i: number): { x: number; y: number; rotation: number } {
  let row = 0;
  let first = 0;
  while (i >= first + BOTTOM_ROW - row) {
    first += BOTTOM_ROW - row;
    row += 1;
  }
  const across = BOTTOM_ROW - row;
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
export const slotX = (slot: number): number => W / 2 + (slot - (IDS.length - 1) / 2) * STACKS.pitch;
/** A stack's place while it is counted, smallest ID first, and once ranked, tallest first. */
export const countedX = (id: number): number => slotX(IDS.indexOf(id));
export const rankedX = (id: number): number => slotX(RANKED.indexOf(id));
/** The foot of the crate `level` crates up a stack. */
export const stackY = (level: number): number => STACKS.base - level * CRATE.size;

/** The multiplication, in a monospaced font so each character's place is known. */
export const EQUATION = { y: 190, size: 96, advance: 0.6 } as const;
