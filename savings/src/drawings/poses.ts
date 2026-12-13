import type { Vec2 } from "@lumiscia/lumen-shared";

/** A stick figure's joints in scene units, facing right toward the jar. */
export interface Pose {
  readonly hip: Vec2;
  readonly neck: Vec2;
  /** Degrees the head leans forward (positive) or back from the line of the spine. */
  readonly tilt: number;
  /** Where the eye sits from the head's centre, which is where the figure looks. */
  readonly look: Vec2;
  readonly nearElbow: Vec2;
  readonly nearHand: Vec2;
  readonly farElbow: Vec2;
  readonly farHand: Vec2;
  readonly backKnee: Vec2;
  readonly backFoot: Vec2;
  readonly frontKnee: Vec2;
  readonly frontFoot: Vec2;
}

const BY_THE_JAR = {
  backKnee: [-198, -74],
  backFoot: [-212, 0],
  frontKnee: [-160, -76],
  frontFoot: [-146, 0],
} as const;

/** By the jar, a coin held over its mouth. The first and last frame. */
export const HOLD: Pose = {
  hip: [-180, -150],
  neck: [-166, -270],
  tilt: 8,
  look: [15, 2],
  nearElbow: [-112, -294],
  nearHand: [-50, -306],
  farElbow: [-198, -212],
  farHand: [-206, -154],
  ...BY_THE_JAR,
};

/** Anticipation: the hand lifts and the body sinks back before the flick. */
export const WIND: Pose = {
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
export const RELEASE: Pose = {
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
export const FOLLOW: Pose = {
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
export const LEAN: Pose = {
  ...HOLD,
  neck: [-162, -270],
  tilt: 14,
  look: [14, 6],
  nearElbow: [-110, -280],
  nearHand: [-58, -256],
};

/** The hand up over the mouth again, letting a coin go. */
export const TOSS: Pose = {
  ...LEAN,
  tilt: 10,
  look: [14, 2],
  nearElbow: HOLD.nearElbow,
  nearHand: HOLD.nearHand,
};

export const STEP_BACK: Pose = {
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

export const WATCH: Pose = {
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

export const LOOK_UP: Pose = {
  ...WATCH,
  neck: [-308, -269],
  tilt: -22,
  look: [11, -16],
  nearElbow: [-284, -212],
  nearHand: [-272, -156],
  farElbow: [-330, -210],
  farHand: [-338, -152],
};

const STANDING_PROUD = {
  backKnee: [-326, -76],
  backFoot: [-344, 0],
  frontKnee: [-284, -76],
  frontFoot: [-266, 0],
} as const;

/** Hands on hips, overshooting back before it settles. */
export const PROUD_OVER: Pose = {
  hip: [-304, -147],
  neck: [-314, -268],
  tilt: -26,
  look: [10, -17],
  nearElbow: [-256, -224],
  nearHand: [-288, -166],
  farElbow: [-366, -222],
  farHand: [-322, -166],
  ...STANDING_PROUD,
};

export const PROUD: Pose = {
  hip: [-304, -151],
  neck: [-310, -271],
  tilt: -18,
  look: [11, -15],
  nearElbow: [-258, -222],
  nearHand: [-288, -164],
  farElbow: [-362, -220],
  farHand: [-322, -164],
  ...STANDING_PROUD,
};

/** A slow breath in while admiring the tree: chest up, chin up. */
export const PROUD_BREATH: Pose = {
  ...PROUD,
  hip: [-304, -152],
  neck: [-311, -275],
  tilt: -23,
  look: [10, -16],
  nearElbow: [-257, -226],
  farElbow: [-363, -224],
};

export const STEP_IN: Pose = {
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
