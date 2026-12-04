import { scene } from "./scene.js";
import type { Primitive, Vec3 } from "./scene.js";

const radians = Math.PI / 180;
const unit = (value: number) => Math.min(1, Math.max(0, value));

export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const inOutSine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** The orbit's progress at `seconds`, eased in and out over `duration`. */
export const orbitProgress = (seconds: number, duration: number) =>
  inOutSine(unit(seconds / duration));

/** The camera's position at `seconds`; it always looks at `scene.camera.target`. */
export function cameraPosition(seconds: number, duration: number): Vec3 {
  const { azimuth, height, radius } = scene.camera;
  const e = orbitProgress(seconds, duration);
  const angle = (azimuth[0] + (azimuth[1] - azimuth[0]) * e) * radians;
  return [
    Math.sin(angle) * radius,
    height[0] + (height[1] - height[0]) * e,
    Math.cos(angle) * radius,
  ];
}

export interface Pose {
  readonly position: Vec3;
  /** Degrees about X then Y, applied yaw first (Euler order YXZ). */
  readonly rotation: Vec3;
  readonly scale: number;
}

/**
 * A primitive circling the chair at `seconds`: around at `orbit` degrees a second, bobbing on a sine
 * and spinning, scaled in with an out-cubic ease from `enter`.
 */
export function primitivePose(primitive: Primitive, seconds: number): Pose {
  const angle = (primitive.phase + primitive.orbit * seconds) * radians;
  const bob =
    primitive.bob *
    Math.sin((2 * Math.PI * seconds) / primitive.bobPeriod + primitive.phase * radians);
  return {
    position: [
      Math.sin(angle) * primitive.radius,
      primitive.height + bob,
      Math.cos(angle) * primitive.radius,
    ],
    rotation: [primitive.spin[0] * seconds, primitive.spin[1] * seconds, 0],
    scale: primitive.size * outCubic(unit((seconds - primitive.enter) / scene.enterDuration)),
  };
}

/** The unit vector a light with `rotation` (degrees, yaw then pitch) shines along: its turned −Z. */
export function lightDirection(rotation: Vec3): Vec3 {
  const pitch = rotation[0] * radians;
  const yaw = rotation[1] * radians;
  return [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
}
