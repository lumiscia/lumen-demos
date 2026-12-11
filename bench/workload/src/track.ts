/** The easings every tool names natively: GSAP `none`, `sine.inOut`, `power2.out`. */
export type Ease = "linear" | "inOutSine" | "outCubic";

export const easings: Readonly<Record<Ease, (progress: number) => number>> = {
  linear: (progress) => progress,
  inOutSine: (progress) => (1 - Math.cos(Math.PI * progress)) / 2,
  outCubic: (progress) => 1 - (1 - progress) ** 3,
};

/** A value at an output frame; `ease` shapes the curve from this key to the next. */
export interface Key {
  readonly frame: number;
  readonly value: number;
  readonly ease?: Ease;
}

/** Keys in strictly increasing frame order, holding before the first and after the last. */
export type Track = readonly [Key, ...Key[]];

/** Each pair of neighbouring keys, as one eased segment. */
export function segments(track: Track): { from: Key; to: Key; ease: Ease }[] {
  return track.slice(1).map((to, index) => {
    const from = track[index]!;
    return { from, to, ease: from.ease ?? "linear" };
  });
}

export function sample(track: Track, frame: number): number {
  let value = track[0].value;
  for (const { from, to, ease } of segments(track)) {
    if (frame <= from.frame) break;
    const progress = Math.min(1, (frame - from.frame) / (to.frame - from.frame));
    value = from.value + (to.value - from.value) * easings[ease](progress);
  }
  return value;
}

/**
 * `keys` played `count` times, `period` frames apart. Where one cycle's last key meets the next
 * cycle's first, the values must agree and the next cycle's key, with its easing, is kept.
 */
export function repeat(keys: Track, period: number, count: number): Track {
  const merged: Key[] = [];
  for (let cycle = 0; cycle < count; cycle++)
    for (const key of keys) {
      const shifted = { ...key, frame: key.frame + cycle * period };
      const previous = merged.at(-1);
      if (previous?.frame !== shifted.frame) merged.push(shifted);
      else if (previous.value !== shifted.value)
        throw new Error(`Keys disagree at frame ${shifted.frame}.`);
      else merged[merged.length - 1] = shifted;
    }
  const [first, ...rest] = merged;
  if (!first) throw new Error("A track needs at least one key.");
  return [first, ...rest];
}
