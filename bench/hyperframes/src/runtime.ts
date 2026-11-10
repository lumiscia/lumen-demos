import type { gsap } from "gsap";
import { layers, video } from "@lumen-demos/bench-workload";
import { layerStyle } from "@lumen-demos/bench-workload/css";

declare global {
  interface Window {
    gsap: typeof gsap;
    __timelines: Record<string, gsap.core.Timeline>;
  }
}
const elements = layers.map((layer) => {
  const element = document.getElementById(layer.id);
  if (!element) throw new Error(`Missing benchmark layer: ${layer.id}`);
  return { layer, element };
});
function paint(seconds: number): void {
  for (const { layer, element } of elements) {
    const style = layerStyle(layer, seconds);
    element.style.transform = style.transform;
    element.style.opacity = String(style.opacity);
  }
}
// GSAP writes the setter during seeks even when timeline callbacks are suppressed.
let currentSeconds = 0;
const clock = {
  get seconds() {
    return currentSeconds;
  },
  set seconds(seconds: number) {
    currentSeconds = seconds;
    paint(seconds);
  },
};
const timeline = window.gsap.timeline({ paused: true });
timeline.fromTo(
  clock,
  { seconds: 0 },
  { seconds: video.seconds, duration: video.seconds, ease: "none", immediateRender: true },
  0,
);
window.__timelines = window.__timelines || {};
window.__timelines.benchmark = timeline;
paint(0);
