/** A number in 0..1 that depends only on the whole numbers `x`, `y` and `seed`. */
export function hash(x: number, y: number, seed = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 362437);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise in 0..1 over the plane, the same on every build. */
export function noise(x: number, y: number, seed = 0): number {
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const smooth = (k: number) => k * k * (3 - 2 * k);
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const [u, v] = [smooth(x - x0), smooth(y - y0)];
  return mix(
    mix(hash(x0, y0, seed), hash(x0 + 1, y0, seed), u),
    mix(hash(x0, y0 + 1, seed), hash(x0 + 1, y0 + 1, seed), u),
    v,
  );
}
