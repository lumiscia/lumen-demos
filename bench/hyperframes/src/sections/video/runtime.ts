import { background, overlays, pip, spec } from "@lumen-demos/bench-workload/sections/video";
import { registerTimeline } from "../../browser.js";

const seconds = (frames: number) => frames / spec.fps;
const { bar, disc, titles } = overlays;
const fade = background.crossfade;
const timeline = window.gsap.timeline({ paused: true });

timeline.fromTo(
  "#serum-fade",
  { opacity: 0 },
  { opacity: 1, duration: seconds(fade.frames), ease: "none" },
  seconds(fade.start),
);
titles.forEach(({ fadeIn }, index) =>
  timeline.fromTo(
    `#title-${index}`,
    { opacity: fadeIn ? 0 : 1 },
    { opacity: fadeIn ? 1 : 0, duration: seconds(fade.frames), ease: "none" },
    seconds(fade.start),
  ),
);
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
timeline.fromTo(
  "#disc",
  { x: 0 },
  { x: disc.toX - disc.fromX, duration: spec.seconds, ease: "none" },
  0,
);
registerTimeline(spec.id, timeline);
