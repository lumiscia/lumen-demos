/** Hermite smoothing of `t`, clamped to 0..1. */
const smooth = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/** 0 before `start`, 1 after `start + length`, eased between. */
export const ramp = (f: number, start: number, length: number): number =>
  smooth((f - start) / length);

/** A sine wave of `period` frames, from -1 to 1. */
export const wave = (f: number, period: number, phase = 0): number =>
  Math.sin(((f + phase) / period) * Math.PI * 2);

/** 0 when open, 1 when shut: shut on each of `at`, opening over the three frames either side. */
export const blink = (f: number, at: readonly number[]): number =>
  at.reduce((shut, t) => Math.max(shut, 1 - Math.abs(f - t) / 3), 0);
