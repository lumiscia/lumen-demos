import { ease, key, type EasingArg, type Expr, type Vec2 } from "@lumiscia/lumen-sdk";

import { FIRST_RELEASE, FRAMES, RESET_AT, TOSSES } from "../beats.js";
import { boil } from "../lib/boil.js";
import { ink, type Drawing } from "../lib/draw.js";
import { Sketch } from "../lib/sketch.js";
import { track } from "../lib/tracks.js";
import {
  FOLLOW,
  HOLD,
  LEAN,
  LOOK_UP,
  PROUD,
  PROUD_BREATH,
  PROUD_OVER,
  RELEASE,
  STEP_BACK,
  STEP_IN,
  TOSS,
  WATCH,
  WIND,
  type Pose,
} from "./poses.js";

const HEAD = 33;

const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** The head's centre: past the neck along the spine, turned by the pose's tilt. */
function head(pose: Pose): Vec2 {
  const [dx, dy] = [pose.neck[0] - pose.hip[0], pose.neck[1] - pose.hip[1]];
  const len = Math.hypot(dx, dy);
  const turn = (pose.tilt * Math.PI) / 180;
  const [ux, uy] = [dx / len, dy / len];
  const reach = HEAD + 5;
  return [
    pose.neck[0] + (ux * Math.cos(turn) - uy * Math.sin(turn)) * reach,
    pose.neck[1] + (ux * Math.sin(turn) + uy * Math.cos(turn)) * reach,
  ];
}

/** The whole figure as one stroke list, in the same order for every pose. */
function sketch(pose: Pose): Sketch {
  const shoulder = mix(pose.neck, pose.hip, 0.1);
  const toe = ([x, y]: Vec2): Vec2 => [x + 15, y - 1];
  const centre = head(pose);
  const eye: Vec2 = [centre[0] + pose.look[0], centre[1] + pose.look[1]];
  return new Sketch()
    .move(toe(pose.backFoot))
    .line(pose.backFoot)
    .bowTo(pose.backKnee, 3)
    .bowTo(pose.hip, 2)
    .bowTo(pose.frontKnee, -2)
    .bowTo(pose.frontFoot, -3)
    .line(toe(pose.frontFoot))
    .move(pose.hip)
    .bowTo(pose.neck, -4)
    .move(pose.farHand)
    .bowTo(pose.farElbow, 3)
    .bowTo(shoulder, 2)
    .bowTo(pose.nearElbow, 3)
    .bowTo(pose.nearHand, 2)
    .circle(centre, HEAD, -110, 378)
    .move(eye)
    .line([eye[0] + 0.5, eye[1]]);
}

interface PoseKey {
  readonly at: number;
  readonly pose: Pose;
  /** How the motion leaves this key toward the next. */
  readonly ease: EasingArg;
}

/** The hand's quick flicks after the first coin: up to release, back down to the rim. */
const tosses: PoseKey[] = TOSSES.flatMap((at) => [
  { at: at - 3, pose: LEAN, ease: ease.inQuad },
  { at, pose: TOSS, ease: ease.outCubic },
]);

/**
 * Flick the first coin in, toss the rest, step back to watch the tree, stand proud, then walk
 * back to the jar for the loop.
 */
const KEYS: readonly PoseKey[] = [
  { at: 0, pose: HOLD, ease: ease.inOutSine },
  { at: 6, pose: HOLD, ease: ease.inOutSine },
  { at: 13, pose: WIND, ease: ease.inQuad },
  { at: FIRST_RELEASE, pose: RELEASE, ease: ease.outCubic },
  { at: 24, pose: FOLLOW, ease: ease.inOutSine },
  { at: 32, pose: LEAN, ease: ease.inOutSine },
  ...tosses,
  { at: 63, pose: LEAN, ease: ease.inOutSine },
  { at: 65, pose: LEAN, ease: ease.inOutSine },
  { at: 75, pose: STEP_BACK, ease: ease.outCubic },
  { at: 88, pose: WATCH, ease: ease.inOutSine },
  { at: 136, pose: LOOK_UP, ease: ease.inOutCubic },
  { at: 152, pose: PROUD_OVER, ease: ease.inOutSine },
  { at: 162, pose: PROUD, ease: ease.inOutSine },
  { at: 187, pose: PROUD_BREATH, ease: ease.inOutSine },
  { at: RESET_AT, pose: PROUD, ease: ease.inOutSine },
  { at: 227, pose: STEP_IN, ease: ease.inOutSine },
  { at: FRAMES, pose: HOLD, ease: ease.linear },
];

/** Where the near hand is, in scene units. */
export const hand: Expr<Vec2> = track(KEYS.map((k) => key(k.at, k.pose.nearHand, k.ease)));

/** The stick figure, morphing pose to pose point by point. */
export const figure = (): Drawing =>
  ink(
    boil((variant) => track(KEYS.map((k) => key(k.at, sketch(k.pose).data(variant, 11), k.ease)))),
  );
