import { add, clamp, cube, div, min, modulo, mul, sin, subtract, time } from "./scalar.js";
import type { Scalar } from "./scalar.js";
import type { Transform } from "./types.js";

export const localTime = (shot: number): Scalar => subtract(modulo(time, 12), shot * 3);
export const progress = (shot: number, start: number, duration: number): Scalar =>
  clamp(div(subtract(localTime(shot), start), duration));
export const outCubic = (value: Scalar): Scalar => subtract(1, cube(subtract(1, value)));
export function outBack(value: Scalar): Scalar {
  const shifted = subtract(value, 1);
  return add(1, mul(2.1, cube(shifted)), mul(1.1, shifted, shifted));
}
export function visibility(shot: number, start = 0): Scalar {
  const local = localTime(shot);
  return clamp(min(mul(subtract(local, start), 60), mul(subtract(3, local), 60)));
}
export const stationary: Transform = { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1 };
export function at(x: Scalar, y: Scalar): Transform {
  return { ...stationary, x, y };
}

export function label(shot: number, x: number, y: number, delay = 0.5): Transform {
  const enter = outCubic(progress(shot, delay, 0.36));
  const exit = cube(progress(shot, 2.62, 0.3));
  return {
    ...at(add(x, mul(-80, exit)), add(y, mul(48, subtract(1, enter)))),
    opacity: mul(visibility(shot, delay), enter, subtract(1, exit)),
  };
}

/** The whole card shares one pivot, so all child text follows its paper exactly. */
export function eject(shot: number, slot: number, x: number, y: number, dx = 0, dy = 0): Transform {
  const enter = outBack(progress(shot, 0.26 + slot * 0.17, 0.72));
  const exit = cube(progress(shot, 2.35 + slot * 0.08, 0.42));
  const angle = add(
    mul(20 - slot * 10, subtract(1, enter)),
    mul((slot - 1) * 4, enter),
    mul(-18, exit),
  );
  const radians = mul(Math.PI / 180, angle);
  const sine = sin(radians);
  const cosine = sin(add(radians, Math.PI / 2));
  const scale = add(0.18, mul(0.82, enter), mul(0.6, exit));
  return {
    x: add(
      1280,
      mul(x - 1280, enter),
      mul(-600, exit),
      mul(scale, subtract(mul(dx, cosine), mul(dy, sine))),
    ),
    y: add(
      500,
      mul(y - 500, enter),
      mul(-280, exit),
      mul(scale, add(mul(dx, sine), mul(dy, cosine))),
    ),
    scaleX: scale,
    scaleY: scale,
    rotation: angle,
    opacity: visibility(shot, 0.26 + slot * 0.17),
  };
}
