import { ease, frame, key, keyframes } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import type { Ease, Track } from "@lumen-demos/bench-workload/sections/effects";

const easings: Readonly<Record<Ease, "linear" | typeof ease.inOutSine | typeof ease.outCubic>> = {
  linear: "linear",
  inOutSine: ease.inOutSine,
  outCubic: ease.outCubic,
};

/** The workload track as `keyframes` on `frame`. */
export function animate(track: Track): Expr<number> {
  const [first, ...rest] = track.map((entry) =>
    key(entry.frame, entry.value, easings[entry.ease ?? "linear"]),
  );
  return keyframes(frame, first!, ...rest);
}
