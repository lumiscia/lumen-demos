import { ease } from "@lumiscia/lumen-shared";
import type { EasingName, Num } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";

/** `easing` applied over `duration` seconds from second `start`. */
export const eased = (easing: EasingName, start: number, duration: number) =>
  ease(easing, ramp(start, duration));

/** 0 → 1 → 0 over `duration`, for impacts. */
export function bump(start: number, duration: number) {
  const t = ramp(start, duration);
  return t.mul(4).mul(t.oneMinus());
}

/** Visible from `start` to `end`, with short fades. */
export function visible(start: number, end = Infinity, fade = 0.12) {
  const shown = ramp(start, fade);
  return end === Infinity ? shown : shown.mul(ramp(end - fade, fade).oneMinus());
}

/** A rigid group: children are positioned and scaled analytically, so nothing is resampled. */
export interface Group {
  readonly x: Num;
  readonly y: Num;
  readonly scale: Num;
}

/** Places a child's top-left corner at a local offset; it scales with the group. */
export function place(group: Group, x: number, y: number) {
  return {
    position: point(plus(group.x, times(group.scale, x)), plus(group.y, times(group.scale, y))),
    scale: point(group.scale, group.scale),
  };
}

/** Places a child by its centre so it can also spin and scale about itself. */
export function pivot(
  group: Group,
  x: number,
  y: number,
  width: number,
  height: number,
  extra: { dx?: Num; dy?: Num; scale?: Num } = {},
) {
  const own = times(group.scale, extra.scale ?? 1);
  return {
    anchor: [width / 2, height / 2] as [number, number],
    position: point(
      plus(group.x, times(group.scale, x + width / 2), extra.dx ?? 0, -width / 2),
      plus(group.y, times(group.scale, y + height / 2), extra.dy ?? 0, -height / 2),
    ),
    scale: point(own, own),
  };
}
