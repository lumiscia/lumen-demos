/** A seeded generator in 0..1 (mulberry32), so every cut and crease is the same on every build. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from a name, so a row keeps its paper when other rows change. */
export function seedOf(name: string): number {
  let hash = 2166136261;
  for (const char of name) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 16777619);
  return hash >>> 0;
}

/** A value between `low` and `high`. */
export const between = (next: () => number, low: number, high: number): number =>
  low + (high - low) * next();

/** -1 or 1. */
export const either = (next: () => number): 1 | -1 => (next() < 0.5 ? -1 : 1);
