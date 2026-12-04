import type { gsap } from "gsap";

declare global {
  interface Window {
    gsap: typeof gsap;
    __timelines: Record<string, gsap.core.Timeline>;
  }
}

/** Hands HyperFrames the paused timeline it seeks for this section. */
export function registerTimeline(id: string, timeline: gsap.core.Timeline): void {
  window.__timelines = window.__timelines || {};
  window.__timelines[id] = timeline;
}
