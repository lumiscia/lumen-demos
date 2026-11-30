import { ease, floor, frame, mod, tween, vec2, type Expr } from "@lumiscia/lumen-sdk";

import { ENTER_AT, LEAVE_AT } from "../beats.js";
import { fill, group, ink, outline, type Drawing, type Placement } from "../components/draw.js";
import { sketch } from "../lib/sketch.js";
import type { Stroke } from "../lib/strokes.js";
import { ACCENT, INK, INK_SOFT, LINE, ROAD_Y, SKY } from "../theme.js";
import { pose } from "./pose.js";

/** Drawings per turn of the cranks, each held for two frames as hand animation is. */
export const POSES = 10;
const HOLD = 2;
const SCALE = 1.14;

/** Which pose the courier is in. */
export const POSE: Expr<number> = mod(floor(frame.div(HOLD)), POSES);

/**
 * It rides in from the left, keeps station while the street scrolls under it, and rides out to
 * the right, leaning back as it brakes in and forward as it pushes off.
 */
const RIDE: Placement = {
  position: vec2(
    tween(-300, 760, ENTER_AT, 58, ease.outCubic).add(tween(0, 1460, LEAVE_AT, 44, ease.inCubic)),
    ROAD_Y,
  ),
  rotation: tween(-4, 0, ENTER_AT + 20, 40, ease.outBack).add(
    tween(0, 5, LEAVE_AT - 6, 24, ease.inOutSine),
  ),
  scale: [SCALE, SCALE],
};

/** The courier on a bicycle, parcel in the basket, in redrawing `variant` of pose `index`. */
export function courier(variant: number, index: number): Drawing {
  const p = pose(index, POSES);
  const drawn = (strokes: readonly Stroke[], seed: number) =>
    outline(sketch(strokes, variant, seed));
  const far = drawn(p.far, 2);
  const bike = drawn(p.bike, 3);
  const parcel = drawn(p.parcel, 5);
  const basket = drawn(p.basket, 7);
  const rider = drawn(p.rider, 8);
  return group(
    [
      // A halo of sky under every line, so the courier reads clear of the street behind it.
      ...[far, bike, parcel, basket, rider].map((g) => ink(g, SKY, LINE + 16)),
      ink(far, INK_SOFT, LINE),
      ink(bike, INK, LINE),
      ink(drawn(p.spokes, 4), INK, LINE - 2.5),
      fill(parcel, ACCENT),
      ink(parcel, INK, LINE),
      ink(drawn(p.tape, 6), INK, LINE - 2),
      ink(basket, INK, LINE - 1),
      ink(rider, INK, LINE),
    ],
    RIDE,
  );
}
