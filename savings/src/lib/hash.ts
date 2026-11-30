/** A uniform number in `0..1` fixed by its inputs, so hand-drawn wobble is the same every render. */
export function hash(...inputs: number[]): number {
  let h = 0x9e3779b9;
  for (const value of inputs) {
    h = Math.imul(h ^ Math.round(value * 1000), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return (h >>> 0) / 0x100000000;
}
