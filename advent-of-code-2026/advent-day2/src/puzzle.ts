/** The waypoints' colours in order along the strip, which repeats them for ever from index 0. */
export const STRIP = ["r", "o", "y", "g", "b", "v"] as const;
export type Colour = (typeof STRIP)[number];

/** The puzzle's public example program. */
const PROGRAM: readonly Colour[] = ["o", "b", "b", "v", "b"];

/** The colour of the waypoint at index `i`, either side of the start. */
export function colourAt(i: number): Colour {
  const colour = STRIP[((i % STRIP.length) + STRIP.length) % STRIP.length];
  if (colour === undefined) throw new Error(`No waypoint at ${i}.`);
  return colour;
}

/** A letter of the program: the waypoints it hops between and how far apart they are. */
export interface Hop {
  readonly letter: Colour;
  readonly from: number;
  readonly to: number;
  readonly distance: number;
}

/** The nearest waypoint of `letter`'s colour strictly ahead of `from`. */
function next(letter: Colour, from: number): number {
  let to = from + 1;
  while (colourAt(to) !== letter) to += 1;
  return to;
}

function run(program: readonly Colour[]): Hop[] {
  const hops: Hop[] = [];
  let at = 0;
  for (const letter of program) {
    const to = next(letter, at);
    hops.push({ letter, from: at, to, distance: to - at });
    at = to;
  }
  return hops;
}

export const HOPS: readonly Hop[] = run(PROGRAM);

export const TOTAL = HOPS.reduce((total, hop) => total + hop.distance, 0);

if (TOTAL !== 16) throw new Error(`Expected the example's total to be 16, got ${TOTAL}.`);

/** The waypoint the program ends on. */
export const END = TOTAL;

/** The next waypoint of the starting colour past the end, where the loop starts over. */
export const RESTART = next(colourAt(0), END);
