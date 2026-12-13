import { expressions as e } from "@lumiscia/lumen-shared";
import type { Expr, FunctionDefinition, Num, Vec2 } from "@lumiscia/lumen-shared";

import { lift } from "../lib/motion.js";
import type { Spot } from "../lib/spot.js";
import { H, W } from "../theme.js";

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
  /** The point of the layer, from its position, that turns and scales: its origin if not given. */
  readonly pivot?: Spot;
  readonly rotation?: Num;
  readonly scale?: Spot;
}

/** The transform params that put a node at a placement, seen through the camera. */
export interface Pose {
  readonly position: Expr<Vec2>;
  readonly anchor: Expr<Vec2>;
  readonly rotation: Expr<number>;
  readonly scale: Expr<Vec2>;
}

/** A camera over the world, as composition functions of time that every layer reads. */
export interface Lens {
  readonly functions: readonly FunctionDefinition[];
  readonly pose: (placement: Placement) => Pose;
  readonly x: (t: Num) => Expr<number>;
  readonly y: (t: Num) => Expr<number>;
  /** Tilt in degrees. */
  readonly turn: (t: Num) => Expr<number>;
  readonly logZoom: (t: Num) => Expr<number>;
  readonly zoom: (t: Num) => Expr<number>;
  /** How much the log of the zoom changes over the frame at `t`. */
  readonly zoomSpeed: (t: Expr<number>) => Expr<number>;
  /** About how many pixels a point near the frame's edge moves over the frame at `t`. */
  readonly speed: (t: Expr<number>) => Expr<number>;
}

/** Half the frame's diagonal: how far from the middle the edge of the picture reaches. */
const REACH = Math.hypot(W, H) / 2;

export function lens(rig: (t: Expr<number>) => Rig): Lens {
  const camX = e.fn("cam_x(t)", (t: Num) => rig(lift(t)).x);
  const camY = e.fn("cam_y(t)", (t: Num) => rig(lift(t)).y);
  const camTurn = e.fn("cam_turn(t)", (t: Num) => rig(lift(t)).turn);
  const camLogZoom = e.fn("cam_log_zoom(t)", (t: Num) => rig(lift(t)).logZoom);
  const camZoom = e.fn("cam_zoom(t)", (t: Num) => e.pow(Math.E, camLogZoom(t)));
  const radians = (t: Num) => camTurn(t).mul(Math.PI / 180);
  const screenX = e.fn("screen_x(x, y, t)", (x: Num, y: Num, t: Num) =>
    e
      .cos(radians(t))
      .mul(lift(x).sub(camX(t)))
      .sub(e.sin(radians(t)).mul(lift(y).sub(camY(t))))
      .mul(camZoom(t))
      .add(W / 2),
  );
  const screenY = e.fn("screen_y(x, y, t)", (x: Num, y: Num, t: Num) =>
    e
      .sin(radians(t))
      .mul(lift(x).sub(camX(t)))
      .add(e.cos(radians(t)).mul(lift(y).sub(camY(t))))
      .mul(camZoom(t))
      .add(H / 2),
  );

  const zoomSpeed = (t: Expr<number>) => e.abs(camLogZoom(t.add(0.5)).sub(camLogZoom(t.sub(0.5))));

  return {
    functions: [camX, camY, camTurn, camLogZoom, camZoom, screenX, screenY],
    pose: ({ at, pivot = [0, 0], rotation = 0, scale = [1, 1] }) => {
      const zoom = camZoom(e.frame);
      return {
        position: e.vec2(
          screenX(at[0], at[1], e.frame).sub(pivot[0]),
          screenY(at[0], at[1], e.frame).sub(pivot[1]),
        ),
        anchor: e.vec2(pivot[0], pivot[1]),
        rotation: camTurn(e.frame).add(rotation),
        scale: e.vec2(zoom.mul(scale[0]), zoom.mul(scale[1])),
      };
    },
    x: camX,
    y: camY,
    turn: camTurn,
    logZoom: camLogZoom,
    zoom: camZoom,
    zoomSpeed,
    speed: (t) => {
      const [before, after] = [t.sub(0.5), t.add(0.5)];
      const pan = e.hypot(camX(after).sub(camX(before)), camY(after).sub(camY(before)));
      const spin = e.abs(camTurn(after).sub(camTurn(before))).mul(Math.PI / 180);
      return pan.mul(camZoom(t)).add(spin.add(zoomSpeed(t)).mul(REACH));
    },
  };
}
