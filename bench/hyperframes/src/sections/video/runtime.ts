import { background, overlays, pip, spec } from "@lumen-demos/bench-workload/sections/video";
import { registerTimeline } from "../../browser.js";
import { tweenTrack } from "../../track.js";

const seconds = (frames: number) => frames / spec.fps;
const { bar, disc } = overlays;
const crossfade = seconds(background.crossfade);
const timeline = window.gsap.timeline({ paused: true });

const fadeIn = (target: string, start: number) =>
  timeline.fromTo(target, { opacity: 0 }, { opacity: 1, duration: crossfade, ease: "none" }, start);

// Each run fades in with its title, and the title fades out as the next run fades in, which is
// `fadeIn(i) * (1 - fadeIn(i + 1))` while the fades do not overlap.
background.runs.forEach(({ start }, index) => {
  if (index > 0) {
    fadeIn(`#fade-${index}`, seconds(start));
    fadeIn(`#title-${index}`, seconds(start));
  }
  const next = background.runs[index + 1];
  if (next)
    timeline.fromTo(
      `#title-${index}`,
      { opacity: 1 },
      { opacity: 0, duration: crossfade, ease: "none", immediateRender: false },
      seconds(next.start),
    );
});
timeline.fromTo(
  "#pip",
  { x: pip.enter.fromX - pip.x },
  { x: 0, duration: seconds(pip.enter.frames), ease: "power2.out" },
  seconds(pip.enter.start),
);
timeline.fromTo(
  "#bar",
  { scaleX: 0 },
  { scaleX: 1, duration: seconds(bar.frames), ease: "power2.out" },
  seconds(bar.start),
);
tweenTrack(timeline, spec.fps, "#disc", disc.x, (x) => ({ x }));
registerTimeline(spec.id, timeline);
