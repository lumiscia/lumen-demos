import { seeded } from "./lib/random.js";
import { BEAT } from "./theme.js";

export interface Hit {
  readonly at: number;
  readonly length: number;
  readonly crush: number;
  readonly mosh: number;
  readonly tear: number;
  readonly split: number;
  readonly invert: number;
}

/**
 * Where the glitch pass strikes: a burst across every cut, and short random hits on the beats
 * between them. None overlap, so each uniform can hold its value through a hit.
 */
export function hits(cuts: readonly number[], frames: number, seed = 6): Hit[] {
  const next = seeded(seed);
  const strike = (at: number, length: number, power: number): Hit => ({
    at,
    length,
    crush: next() < 0.45 * power ? 8 + Math.floor(next() * 40) : 0,
    mosh: next() < 0.6 ? 0.1 + next() * 0.5 * power : 0,
    tear: 0.2 + next() * 0.6 * power,
    split: 6 + next() * 30 * power,
    invert: next() < 0.12 * power ? 1 : 0,
  });
  const list: Hit[] = [];
  for (let beat = 1; beat * BEAT < frames - BEAT; beat += 1) {
    const at = beat * BEAT;
    if (cuts.includes(at)) list.push(strike(at - 4, 4 + Math.floor(next() * 8), 1));
    else if (next() < 0.42)
      list.push(strike(at + (next() < 0.5 ? 0 : BEAT / 2), 2 + Math.floor(next() * 3), 0.5));
  }
  return list;
}
