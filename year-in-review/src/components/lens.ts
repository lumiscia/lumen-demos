import { abs, cos, fn, frame, pow, sin, vec2 } from "@lumiscia/lumen-shared";
import type { Expr, FunctionDefinition, Num, Vec2 } from "@lumiscia/lumen-shared";

import { neg, point, sum, times, type Spot } from "../lib/num.js";
import { H, W } from "../theme.js";
import { constant } from "../timing.js";

/** Where the camera is at one moment: the world point at the centre of the frame, its tilt in degrees and the log of its zoom. */
export interface Rig {
  readonly x: Expr<number>;
  readonly y: Expr<number>;
  readonly turn: Expr<number>;
  readonly logZoom: Expr<number>;
}

export interface Placement {
  /** The world point the pivot sits on. */
  readonly at: Spot;
  /** The point of the layer, from its position, that turns and scales: the origin if not given. */
  readonly pivot?: Spot;
  readonly rotation?: Num;
  readonly scale?: Num | Spot;
}

export interface Pose {
  readonly position: readonly [number, number] | Expr<Vec2>;
  readonly anchor: readonly [number, number] | Expr<Vec2>;
  readonly rotation: Expr<number>;
  readonly scale: Expr<Vec2>;
}

/** A camera over the world, as composition functions of time that every layer reads. */
export interface Lens {
  readonly functions: readonly FunctionDefinition[];
  /** Params that put a layer at `placement` in the world, seen through the camera. */
  readonly pose: (placement: Placement) => Pose;
  readonly x: (t: Num) => Expr<number>;
  readonly y: (t: Num) => Expr<number>;
  /** Tilt in degrees. */
  readonly turn: (t: Num) => Expr<number>;
  readonly zoom: (t: Num) => Expr<number>;
  readonly logZoom: (t: Num) => Expr<number>;
  /** How fast the zoom changes across the frame at `t`, as the change in its log. */
  readonly zoomSpeed: (t: Expr<number>) => Expr<number>;
}

export function lens(rig: (t: Expr<number>) => Rig): Lens {
  const camx = fn("cam_x(t)", (t: Num) => rig(constant(t)).x);
  const camy = fn("cam_y(t)", (t: Num) => rig(constant(t)).y);
  const camr = fn("cam_turn(t)", (t: Num) => rig(constant(t)).turn);
  const camlz = fn("cam_log_zoom(t)", (t: Num) => rig(constant(t)).logZoom);
  const camz = fn("cam_zoom(t)", (t: Num) => pow(Math.E, camlz(t)));
  const rad = (t: Num) => camr(t).mul(Math.PI / 180);
  const sx = fn("screen_x(x, y, t)", (x: Num, y: Num, t: Num) =>
    camz(t)
      .mul(
        cos(rad(t))
          .mul(constant(x).sub(camx(t)))
          .sub(sin(rad(t)).mul(constant(y).sub(camy(t)))),
      )
      .add(W / 2),
  );
  const sy = fn("screen_y(x, y, t)", (x: Num, y: Num, t: Num) =>
    camz(t)
      .mul(
        sin(rad(t))
          .mul(constant(x).sub(camx(t)))
          .add(cos(rad(t)).mul(constant(y).sub(camy(t)))),
      )
      .add(H / 2),
  );

  const pose = ({ at, pivot = [0, 0], rotation = 0, scale = 1 }: Placement): Pose => {
    const [sx0, sy0] = typeof scale === "object" && "length" in scale ? scale : [scale, scale];
    const zoom = camz(frame);
    return {
      position: point(
        sum(sx(at[0], at[1], frame), neg(pivot[0])),
        sum(sy(at[0], at[1], frame), neg(pivot[1])),
      ),
      anchor: point(pivot[0], pivot[1]),
      rotation: camr(frame).add(rotation),
      scale: vec2(times(zoom, sx0), times(zoom, sy0)),
    };
  };

  return {
    functions: [camx, camy, camr, camlz, camz, sx, sy],
    pose,
    x: (t) => camx(t),
    y: (t) => camy(t),
    turn: (t) => camr(t),
    zoom: (t) => camz(t),
    logZoom: (t) => camlz(t),
    zoomSpeed: (t) => abs(camlz(t.add(0.5)).sub(camlz(t.sub(0.5)))),
  };
}
