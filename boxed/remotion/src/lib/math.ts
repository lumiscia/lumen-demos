// Lumen's expression helpers, ported to plain numbers.
export const clamp = (x: number, low: number, high: number) => Math.min(Math.max(x, low), high);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const fract = (x: number) => x - Math.floor(x);
export const mod = (x: number, m: number) => x - Math.floor(x / m) * m;
export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
export const decay = (t: number, rate: number) => Math.exp(-t * rate);
/** A damped overshoot from 0 that settles on 1. */
export const pop = (elapsed: number) => {
  const t = Math.max(0, elapsed);
  return 1 - decay(t, 8) * Math.cos(t * 9);
};

const c1 = 1.70158;
const c3 = c1 + 1;
export const ease = {
  linear: (t: number) => t,
  outQuad: (t: number) => 1 - (1 - t) ** 2,
  outCubic: (t: number) => 1 - (1 - t) ** 3,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  inExpo: (t: number) => 2 ** (10 * t - 10),
  outBack: (t: number) => 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2,
} as const;
export type Easing = keyof typeof ease | "hold";

/** Unit step response of a mass-1 damped spring, `t` seconds after release. */
export function spring(t: number, stiffness: number, damping: number) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * w0);
  const d = damping / 2;
  if (Math.abs(zeta - 1) < 1e-9) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-d * t) * (Math.cos(wd * t) + (d / wd) * Math.sin(wd * t));
  }
  const ratio = w0 / d;
  const wd = d * Math.sqrt((1 - ratio) * (1 + ratio));
  const fast = d + wd;
  const slow = stiffness / fast;
  const r = slow / fast;
  return 1 - (Math.exp(-slow * t) - r * Math.exp(-fast * t)) / (1 - r);
}

export type Key<T> = readonly [at: number, value: T, easing?: Easing];

/** Keyframes where each key's easing shapes the segment that follows it. */
export function keyframes(t: number, keys: readonly Key<number>[]): number {
  const first = keys[0]!;
  if (t <= first[0]) return first[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [at, value, easing = "linear"] = keys[i]!;
    const [next, target] = keys[i + 1]!;
    if (t < next) {
      if (easing === "hold") return value;
      return mix(value, target, ease[easing]((t - at) / (next - at)));
    }
  }
  return keys[keys.length - 1]![1];
}

/** The value of the last key at or before `t`. */
export function hold<T>(t: number, keys: readonly (readonly [number, T])[]): T {
  let value = keys[0]![1];
  for (const [at, v] of keys) if (t >= at) value = v;
  return value;
}

// Lumen's `random`: SplitMix64 over the bits of the seed and input, so instances land where they do there.
const mask = (1n << 64n) - 1n;
function mixBits(value: bigint) {
  let z = (value + 0x9e3779b97f4a7c15n) & mask;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & mask;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & mask;
  return z ^ (z >> 31n);
}
const view = new DataView(new ArrayBuffer(8));
function bits(value: number) {
  if (value === 0) return 0n;
  view.setFloat64(0, value);
  return view.getBigUint64(0);
}
export function random(seed: number, x: number) {
  const hash = mixBits(mixBits(bits(seed)) ^ bits(x));
  return Number(hash >> 11n) / 9007199254740992;
}

export const range = (count: number) => Array.from({ length: count }, (_, i) => i);
export const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const degrees = (r: number) => (r * 180) / Math.PI;
