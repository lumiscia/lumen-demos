import type { gsap } from "gsap";

interface HyperframesGlobals {
  buildReady?: Record<string, Promise<unknown>>;
}

declare global {
  interface Window {
    gsap: typeof gsap;
    __timelines: Record<string, gsap.core.Timeline>;
    __hf?: HyperframesGlobals;
  }
}

/** Hands HyperFrames the paused timeline it seeks for this section. */
export function registerTimeline(id: string, timeline: gsap.core.Timeline): void {
  window.__timelines = window.__timelines || {};
  window.__timelines[id] = timeline;
}

/** Makes the first frame wait for `ready`, such as a model or font still loading. */
export function holdFirstFrame(id: string, ready: Promise<unknown>): void {
  window.__hf = window.__hf ?? {};
  window.__hf.buildReady = { ...window.__hf.buildReady, [id]: ready };
}

/**
 * Registers a timeline that calls `paint(seconds)` on every seek, and paints the first frame.
 * GSAP writes the setter during seeks even when timeline callbacks are suppressed.
 */
export function registerClock(
  id: string,
  duration: number,
  paint: (seconds: number) => void,
): void {
  let current = 0;
  const clock = {
    get seconds() {
      return current;
    },
    set seconds(seconds: number) {
      current = seconds;
      paint(seconds);
    },
  };
  const timeline = window.gsap.timeline({ paused: true });
  timeline.fromTo(
    clock,
    { seconds: 0 },
    { seconds: duration, duration, ease: "none", immediateRender: true },
    0,
  );
  registerTimeline(id, timeline);
  paint(0);
}

export function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: ${id}`);
  return element;
}
