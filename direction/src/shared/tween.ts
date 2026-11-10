import type { EasingName, ExpressionString } from "@lumiscia/lumen-shared";

function decimal(value: number): number {
  return Math.round(value * 100_000) / 100_000;
}

/** An engine `tween` term in frames; `start` may itself be an expression such as a per-glyph delay. */
export function tween(
  from: number,
  to: number,
  start: number | string,
  frames: number,
  ease: EasingName = "out_cubic",
): string {
  const begin = typeof start === "number" ? decimal(start) : start;
  return `tween(${decimal(from)}, ${decimal(to)}, ${begin}, ${decimal(frames)}, '${ease}')`;
}

/** Rises from 0 to 1 with overshoot and settle, released at frame `start`. */
export function spring(start: number | string, stiffness = 170, damping = 26): string {
  return `spring(max(0, frame - (${start})) / fps, ${stiffness}, ${damping})`;
}

/** 1 from frame `start` up to, but not including, frame `end`. */
export function between(start: number, end: number): string {
  return `clamp(frame - ${start - 1}, 0, 1) * clamp(${end} - frame, 0, 1)`;
}

export function expression(term: string | number): ExpressionString {
  return `=${term}`;
}
