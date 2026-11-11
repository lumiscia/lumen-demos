export type Formula = `=${string}`;
export type Easing = "out_cubic" | "in_cubic" | "in_out_cubic" | "out_back" | "in_back";

/** Seconds. Each beat is caused by the one before it. */
export const beats = {
  fps: 30,
  duration: 10,
  plans: [0, 2.0, 2.9],
  launch: 0.45,
  flight: 0.5,
  compile: 0.95,
  fold: 4.5,
  lift: 4.7,
  liftDuration: 0.9,
  peel: 5.65,
  frameTwo: 6.7,
  frameThree: 7.95,
  close: 9.0,
} as const;

export const ease = (easing: Easing, start: number, duration: number): string =>
  `${easing}(clamp((time - ${start.toFixed(3)}) / ${duration}, 0, 1))`;
export const ramp = (start: number, duration: number): string =>
  `clamp((time - ${start.toFixed(3)}) / ${duration}, 0, 1)`;
/** 0 → 1 → 0 over `duration`, for impacts. */
export const bump = (start: number, duration: number): string =>
  `(4 * ${ramp(start, duration)} * (1 - ${ramp(start, duration)}))`;
/** Visible from `start` to `end`, with short fades. */
export const visible = (start: number, end = Infinity, fade = 0.12): string =>
  end === Infinity ? ramp(start, fade) : `${ramp(start, fade)} * (1 - ${ramp(end - fade, fade)})`;

/** A rigid group: children are positioned and scaled analytically, so nothing is resampled. */
export interface Group {
  readonly x: string;
  readonly y: string;
  readonly scale: string;
}
export const fixed = (x: number, y: number): Group => ({ x: String(x), y: String(y), scale: "1" });

/** Places a child's top-left corner at a local offset; it scales with the group. */
export function place(group: Group, x: number, y: number) {
  return {
    position:
      `=vec2(${group.x} + (${group.scale}) * ${x}, ${group.y} + (${group.scale}) * ${y})` as const,
    scale: `=vec2(${group.scale}, ${group.scale})` as const,
  };
}

/** Places a child by its centre so it can also spin and scale about itself. */
export function pivot(
  group: Group,
  x: number,
  y: number,
  width: number,
  height: number,
  extra: { dx?: string; dy?: string; scale?: string } = {},
) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const own = extra.scale ?? "1";
  return {
    anchor: [width / 2, height / 2] as [number, number],
    position:
      `=vec2(${group.x} + (${group.scale}) * ${cx} + (${extra.dx ?? "0"}) - ${width / 2}, ${group.y} + (${group.scale}) * ${cy} + (${extra.dy ?? "0"}) - ${height / 2})` as const,
    scale: `=vec2((${group.scale}) * (${own}), (${group.scale}) * (${own}))` as const,
  };
}
