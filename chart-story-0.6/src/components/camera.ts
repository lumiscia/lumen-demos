import {
  cos,
  hypot,
  moves,
  sin,
  vec2,
  type EasingArg,
  type Expr,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";
import { sum, times } from "../lib/num.js";
import { H, W } from "../theme.js";
import { SMOOTH } from "../timing.js";

/** The point on screen the camera's focus lands on. */
export const ANCHOR = [W / 2, H / 2] as const;

/** Where the camera looks in chart space, its turn in degrees and its zoom. */
export interface Camera {
  readonly x: Expr<number>;
  readonly y: Expr<number>;
  readonly rotate: Expr<number>;
  readonly zoom: Expr<number>;
}

/** An eased change of `by` over `frames` from frame `start`. */
export interface Step {
  readonly by: number;
  readonly start: number;
  readonly frames: number;
  readonly ease?: EasingArg;
}

export interface CameraPlan {
  readonly x: readonly [number, readonly Step[]];
  readonly y: readonly [number, readonly Step[]];
  readonly rotate: readonly [number, readonly Step[]];
  readonly zoom: readonly [number, readonly Step[]];
}

/** `base` moved by each step, the steps overlapping so the value need never rest. */
function track([base, steps]: readonly [number, readonly Step[]], lag: number): Expr<number> {
  return moves(
    base,
    steps.map((step) => ({
      by: step.by,
      start: step.start + lag,
      duration: step.frames,
      ease: step.ease ?? SMOOTH,
    })),
  );
}

/** The camera as it was `lag` frames ago. */
export function camera(plan: CameraPlan, lag = 0): Camera {
  return {
    x: track(plan.x, lag),
    y: track(plan.y, lag),
    rotate: track(plan.rotate, lag),
    zoom: track(plan.zoom, lag),
  };
}

const RAD = Math.PI / 180;

/** Where the chart point `x`, `y` is on screen. */
export function place(camera: Camera, x: Num, y: Num): Expr<Vec2> {
  const turn = camera.rotate.mul(RAD);
  const c = cos(turn);
  const s = sin(turn);
  const dx = sum(x, camera.x.mul(-1));
  const dy = sum(y, camera.y.mul(-1));
  const across = c.mul(dx).sub(s.mul(dy));
  const down = s.mul(dx).add(c.mul(dy));
  return vec2(camera.zoom.mul(across).add(ANCHOR[0]), camera.zoom.mul(down).add(ANCHOR[1]));
}

/** A chart-space size as it shows on screen. */
export const scaled = (camera: Camera, size: Num): Num => times(size, camera.zoom);

/** How far the focus moved on screen in the last frame, in pixels. */
export const travel = (now: Camera, before: Camera): Expr<number> =>
  hypot(now.x.sub(before.x), now.y.sub(before.y)).mul(now.zoom);
