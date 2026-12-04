import { Easing, interpolate } from "remotion";
import { segments } from "@lumen-demos/bench-workload/sections/effects";
import type { Ease, Track } from "@lumen-demos/bench-workload/sections/effects";

const easings: Readonly<Record<Ease, (progress: number) => number>> = {
  linear: Easing.linear,
  inOutSine: Easing.inOut(Easing.sin),
  outCubic: Easing.out(Easing.cubic),
};

/** The track's value at `frame`, interpolating the segment it falls in. */
export function valueAt(track: Track, frame: number): number {
  const segment = segments(track).find(({ to }) => frame < to.frame) ?? segments(track).at(-1);
  if (!segment) return track[0].value;
  const { from, to, ease } = segment;
  return interpolate(frame, [from.frame, to.frame], [from.value, to.value], {
    easing: easings[ease],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
