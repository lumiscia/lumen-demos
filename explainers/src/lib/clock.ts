import { clamp, ease, fps, frame, max, spring, time } from "@lumiscia/lumen-sdk";
import type { EasingName, Num } from "@lumiscia/lumen-sdk";

/** 1 from frame `start` up to, but not including, frame `end`, so finished layers stop drawing. */
export function between(start: Num, end: Num) {
  return clamp(frame.sub(start).add(1), 0, 1).mul(clamp(frame.sub(end).mul(-1), 0, 1));
}

/** Rises from 0 to 1 with overshoot and settle, released at frame `start`. */
export function springFrom(start: Num, stiffness = 170, damping = 26) {
  return spring(max(0, frame.sub(start)).div(fps), stiffness, damping);
}

/** 0 before second `start`, rising linearly to 1 over `duration` seconds. */
export function ramp(start: number, duration: number) {
  return clamp(time.sub(start).div(duration), 0, 1);
}

/** `easing` applied over `duration` seconds from second `start`. */
export function eased(easing: EasingName, start: number, duration: number) {
  return ease(easing, ramp(start, duration));
}
