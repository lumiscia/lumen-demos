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
 * `keys` played `count` times, `period` frames apart. A key on the same frame as the one before it
 * must repeat its value, and is dropped.
 */
export function repeat(keys: Track, period: number, count: number): Track {
  const [first, ...rest] = Array.from({ length: count }, (_, cycle) =>
    keys.map((key) => ({ ...key, frame: key.frame + cycle * period })),
  )
    .flat()
    .filter((key, index, all) => {
      const previous = all[index - 1];
      if (previous?.frame !== key.frame) return true;
      if (previous.value !== key.value) throw new Error(`Keys disagree at frame ${key.frame}.`);
      return false;
    });
  return [first!, ...rest];
}
