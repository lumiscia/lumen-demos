import type { gsap } from "gsap";
import { segments } from "@lumen-demos/bench-workload/sections/effects";
import type { Ease, Track } from "@lumen-demos/bench-workload/sections/effects";

const fps = 30;
const easings: Readonly<Record<Ease, string>> = {
  linear: "none",
  inOutSine: "sine.inOut",
  outCubic: "power2.out",
};

/** One `fromTo` per segment of `track`, writing each value to `target` through `vars`. */
export function tweenTrack(
  timeline: gsap.core.Timeline,
  target: string,
  track: Track,
  vars: (value: number) => gsap.TweenVars,
): void {
  segments(track).forEach(({ from, to, ease }, index) =>
    timeline.fromTo(
      target,
      vars(from.value),
      {
        ...vars(to.value),
        duration: (to.frame - from.frame) / fps,
        ease: easings[ease],
        immediateRender: index === 0,
      },
      from.frame / fps,
    ),
  );
}
