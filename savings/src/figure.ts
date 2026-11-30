import { ease, key, type EasingArg, type Expr, type Vec2 } from "@lumiscia/lumen-shared";

import { boil, Sketch, stroke, track, type Layer, type Pt } from "./ink.js";
import { ORIGIN, RESET_AT, TOSSES } from "./theme.js";

/** A stick figure's joints in scene units, facing right toward the jar. */
export interface Pose {
  readonly hip: Pt;
  readonly neck: Pt;
  /** Degrees the head leans forward (positive) or back from the line of the spine. */
  readonly tilt: number;
  /** Where the eye sits from the head's centre, which is where the figure looks. */
  readonly look: Pt;
  readonly nearElbow: Pt;
  readonly nearHand: Pt;
  readonly farElbow: Pt;
  readonly farHand: Pt;
  readonly backKnee: Pt;
  readonly backFoot: Pt;
  readonly frontKnee: Pt;
  readonly frontFoot: Pt;
}

const HEAD = 33;

const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function head(pose: Pose): Pt {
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
  const toe = ([x, y]: Pt): Pt => [x + 15, y - 1];
  const centre = head(pose);
  const eye: Pt = [centre[0] + pose.look[0], centre[1] + pose.look[1]];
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

const LEGS = {
  backKnee: [-198, -74],
  backFoot: [-212, 0],
  frontKnee: [-160, -76],
  frontFoot: [-146, 0],
} as const;

/** By the jar, a coin held over its mouth. The first and last frame. */
const HOLD: Pose = {
  hip: [-180, -150],
  neck: [-166, -270],
  tilt: 8,
  look: [15, 2],
  nearElbow: [-112, -294],
  nearHand: [-50, -306],
  farElbow: [-198, -212],
  farHand: [-206, -154],
  ...LEGS,
};

/** Anticipation: the hand lifts and the body sinks back before the flick. */
const WIND: Pose = {
  hip: [-183, -144],
  neck: [-176, -264],
  tilt: -6,
  look: [14, -3],
  nearElbow: [-126, -298],
  nearHand: [-66, -322],
  farElbow: [-204, -206],
  farHand: [-214, -150],
  backKnee: [-204, -72],
  backFoot: [-212, 0],
  frontKnee: [-166, -74],
  frontFoot: [-146, 0],
};

/** The flick: the coin leaves the hand here. */
const RELEASE: Pose = {
  hip: [-176, -150],
  neck: [-154, -268],
  tilt: 18,
  look: [14, 6],
  nearElbow: [-96, -286],
  nearHand: [-34, -270],
  farElbow: [-196, -222],
  farHand: [-228, -176],
  backKnee: [-196, -76],
  backFoot: [-212, 0],
  frontKnee: [-158, -78],
  frontFoot: [-146, 0],
};

/** Follow-through: the arm carries on down past the rim. */
const FOLLOW: Pose = {
  ...HOLD,
  neck: [-158, -269],
  tilt: 22,
  look: [13, 9],
  nearElbow: [-104, -262],
  nearHand: [-56, -230],
  farElbow: [-200, -216],
  farHand: [-220, -162],
};

/** Leaning on the rim, watching the coins go in. */
const LEAN: Pose = {
  ...HOLD,
  neck: [-162, -270],
  tilt: 14,
  look: [14, 6],
  nearElbow: [-110, -280],
  nearHand: [-58, -256],
};

const TOSS: Pose = {
  ...LEAN,
  tilt: 10,
  look: [14, 2],
  nearElbow: HOLD.nearElbow,
  nearHand: HOLD.nearHand,
};

const STEP_BACK: Pose = {
  hip: [-242, -144],
  neck: [-238, -264],
  tilt: 0,
  look: [13, -6],
  nearElbow: [-212, -212],
  nearHand: [-196, -156],
  farElbow: [-262, -210],
  farHand: [-284, -160],
  backKnee: [-278, -72],
  backFoot: [-300, -8],
  frontKnee: [-226, -72],
  frontFoot: [-210, 0],
};

const WATCH: Pose = {
  hip: [-302, -150],
  neck: [-300, -270],
  tilt: -8,
  look: [13, -10],
  nearElbow: [-278, -212],
  nearHand: [-268, -154],
  farElbow: [-322, -212],
  farHand: [-332, -154],
  backKnee: [-318, -76],
  backFoot: [-328, 0],
  frontKnee: [-288, -76],
  frontFoot: [-274, 0],
};

const LOOK_UP: Pose = {
  ...WATCH,
  neck: [-308, -269],
  tilt: -22,
  look: [11, -16],
  nearElbow: [-284, -212],
  nearHand: [-272, -156],
  farElbow: [-330, -210],
  farHand: [-338, -152],
};

const PROUD_LEGS = {
  backKnee: [-326, -76],
  backFoot: [-344, 0],
  frontKnee: [-284, -76],
  frontFoot: [-266, 0],
} as const;

/** Hands on hips, overshooting back before it settles. */
const PROUD_OVER: Pose = {
  hip: [-304, -147],
  neck: [-314, -268],
  tilt: -26,
  look: [10, -17],
  nearElbow: [-256, -224],
  nearHand: [-288, -166],
  farElbow: [-366, -222],
  farHand: [-322, -166],
  ...PROUD_LEGS,
};

const PROUD: Pose = {
  hip: [-304, -151],
  neck: [-310, -271],
  tilt: -18,
  look: [11, -15],
  nearElbow: [-258, -222],
  nearHand: [-288, -164],
  farElbow: [-362, -220],
  farHand: [-322, -164],
  ...PROUD_LEGS,
};

const STEP_IN: Pose = {
  hip: [-238, -145],
  neck: [-226, -265],
  tilt: 6,
  look: [15, -2],
  nearElbow: [-196, -214],
  nearHand: [-166, -166],
  farElbow: [-252, -212],
  farHand: [-268, -158],
  backKnee: [-258, -74],
  backFoot: [-282, -8],
  frontKnee: [-214, -74],
  frontFoot: [-196, 0],
};

interface Key {
  readonly at: number;
  readonly pose: Pose;
  /** How the motion leaves this key toward the next. */
  readonly ease: EasingArg;
}

/** The hand's quick flicks after the first coin: up to release, back down to the rim. */
const tosses: Key[] = TOSSES.flatMap((at) => [
  { at: at - 3, pose: LEAN, ease: ease.inQuad },
  { at, pose: TOSS, ease: ease.outCubic },
]);

/** When the first coin leaves the hand. */
export const FIRST_RELEASE = 18;

const KEYS: readonly Key[] = [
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
  { at: RESET_AT, pose: PROUD, ease: ease.inOutSine },
  { at: 227, pose: STEP_IN, ease: ease.inOutSine },
  { at: 240, pose: HOLD, ease: ease.linear },
];

/** Where the near hand is, on the canvas. */
export const hand: Expr<Vec2> = track(
  KEYS.map((k) =>
    key(k.at, [k.pose.nearHand[0] + ORIGIN[0], k.pose.nearHand[1] + ORIGIN[1]], k.ease),
  ),
);

/** Where the near hand rests at a toss, in scene units. */
export const TOSS_HAND: Pt = TOSS.nearHand;
export const RELEASE_HAND: Pt = RELEASE.nearHand;

export function figure(): Layer {
  const sketches = KEYS.map((k) => sketch(k.pose));
  return boil((variant) =>
    stroke({
      data: track(KEYS.map((k, i) => key(k.at, sketches[i]!.data(variant, 11), k.ease))),
    }),
  );
}
