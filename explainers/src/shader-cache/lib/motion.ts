import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import type { Drawing } from "../../lib/draw.js";

/** 0 → 1 → 0 over `duration` seconds, for impacts. */
export function bump(start: number, duration: number) {
  const t = ramp(start, duration);
  return t.mul(4).mul(t.oneMinus());
}

/** Shown from second `start` to `end`, with short fades. */
export function visible(start: number, end = Infinity, fade = 0.12) {
  const shown = ramp(start, fade);
  return end === Infinity ? shown : shown.mul(ramp(end - fade, fade).oneMinus());
}

/** A rigid group: where its local origin sits on screen, and how much it is scaled. */
export interface Group {
  readonly x: Num;
  readonly y: Num;
  readonly scale: Num;
}

/** Draws `drawings`, laid out in the group's local pixels, where the group is. */
export function grouped(group: Group, drawings: Drawing[]): Drawing {
  return n.merge_2d({
    position: e.vec2(group.x, group.y),
    scale: e.vec2(group.scale, group.scale),
    drawings,
  });
}
