import type { Part } from "../components/actor.js";
import { bend, circle, ellipse, loop, polygon, polyline } from "../lib/path.js";
import { add, frameOf, lerp, mix, rotate, type Pt } from "../lib/vec.js";
import {
  BAND,
  BRASS,
  FINE,
  HAIRLINE,
  HAT,
  HAT_SHADE,
  INK,
  KHAKI,
  KHAKI_SHADE,
  LEATHER,
  LINE,
  WHITE,
} from "../theme.js";
import { joint, type Bend } from "./rig.js";

/**
 * A soldier in figure units: the feet stand on y = 0, up is negative, and he faces right. The
 * torso is drawn from the front and the head in three-quarter view, as stick-figure explainers do.
 */
export interface SoldierPose {
  /** The middle of the hips. */
  readonly hip: Pt;
  /** Degrees the torso tips forward about the hips. */
  readonly lean: number;
  /** Degrees the head tips forward on top of that. */
  readonly tilt: number;
  /** Where the eyes sit from the head's centre, which is where he looks. */
  readonly look: Pt;
  /** Brows from worried (-1) to determined (1). */
  readonly mood: number;
  /** Mouth from a frown (-1) to a smile (1). */
  readonly smile: number;
  /** 0 open to 1 shut. */
  readonly blink: number;
  /** The hands of the left and right arm as drawn. */
  readonly hands: readonly [Pt, Pt];
  readonly feet: readonly [Pt, Pt];
  readonly elbows: readonly [Bend, Bend];
}

export const STAND: SoldierPose = {
  hip: [0, -172],
  lean: 0,
  tilt: 0,
  look: [22, 0],
  mood: 0,
  smile: 0,
  blink: 0,
  hands: [
    [-62, -200],
    [62, -200],
  ],
  feet: [
    [-30, 0],
    [34, 0],
  ],
  elbows: [1, -1],
};

/** `a` eased toward `b` by `t`. The elbows flip halfway. */
export function blendSoldier(a: SoldierPose, b: SoldierPose, t: number): SoldierPose {
  return {
    hip: mix(a.hip, b.hip, t),
    lean: lerp(a.lean, b.lean, t),
    tilt: lerp(a.tilt, b.tilt, t),
    look: mix(a.look, b.look, t),
    mood: lerp(a.mood, b.mood, t),
    smile: lerp(a.smile, b.smile, t),
    blink: lerp(a.blink, b.blink, t),
    hands: [mix(a.hands[0], b.hands[0], t), mix(a.hands[1], b.hands[1], t)],
    feet: [mix(a.feet[0], b.feet[0], t), mix(a.feet[1], b.feet[1], t)],
    elbows: t < 0.5 ? a.elbows : b.elbows,
  };
}

const HEAD = 74;
const TORSO = 165;
const UPPER_ARM = 70;
const FOREARM = 68;
const THIGH = 92;
const SHIN = 90;
/** Arms and legs are single ink lines this wide. */
const LIMB = 8;

/** The tunic's outline around the hips, flared at the hem. */
const TUNIC: readonly Pt[] = [
  [-24, -TORSO],
  [-52, -154],
  [-57, -110],
  [-50, -42],
  [-60, 16],
  [0, 22],
  [60, 16],
  [50, -42],
  [57, -110],
  [52, -154],
  [24, -TORSO],
  [0, -160],
];
const TUNIC_SHADE: readonly Pt[] = [
  [-52, -154],
  [-57, -110],
  [-50, -42],
  [-60, 16],
  [-34, 20],
  [-30, -42],
  [-34, -110],
  [-30, -158],
];
const BELT: readonly Pt[] = [
  [-51, -36],
  [51, -36],
  [52, -14],
  [-53, -14],
];
const BUCKLE: readonly Pt[] = [
  [-10, -39],
  [10, -39],
  [10, -11],
  [-10, -11],
];
/** The V of the open collar. */
const COLLAR: readonly Pt[] = [
  [-24, -TORSO],
  [0, -138],
  [24, -TORSO],
];
const BUTTONS: readonly Pt[] = [
  [-28, -121],
  [28, -121],
  [0, -144],
  [0, -100],
  [0, -66],
];

const pocket = (x: number): Pt[] => [
  [x - 14, -128],
  [x + 14, -128],
  [x + 14, -98],
  [x - 14, -98],
];
const flap = (x: number): Pt[] => [
  [x - 16, -132],
  [x + 16, -132],
  [x + 16, -122],
  [x, -116],
  [x - 16, -122],
];

export function soldier(p: SoldierPose): Part[] {
  const torso = frameOf(p.hip, p.lean);
  const onTorso = (points: readonly Pt[]) => points.map(torso);
  const neck = torso([0, -TORSO + 4]);
  const headTurn = p.lean + p.tilt;
  const centre = rotate(add(neck, [0, -HEAD + 6]), neck, headTurn);
  const head = frameOf(centre, headTurn);

  const shoulders: readonly [Pt, Pt] = [torso([-44, -146]), torso([44, -146])];
  const elbows = shoulders.map((s, i) => joint(s, p.hands[i]!, UPPER_ARM, FOREARM, p.elbows[i]!));
  const hips: readonly [Pt, Pt] = [add(p.hip, [-20, 0]), add(p.hip, [20, 0])];
  const knees = hips.map((h, i) => joint(h, p.feet[i]!, THIGH, SHIN, -1));

  const [lx, ly] = p.look;
  const eyes = [-15, 15].map((dx) => head([lx + dx, ly - 4]));
  const m = p.mood * 4.5;
  const brows = [
    polyline([head([lx - 25, ly - 25 - m]), head([lx - 7, ly - 25 + m])]),
    polyline([head([lx + 7, ly - 25 + m]), head([lx + 25, ly - 25 - m])]),
  ].join(" ");
  const mouth = bend(
    head([lx - 8, ly + 30]),
    head([lx, ly + 30 + p.smile * 9]),
    head([lx + 8, ly + 30]),
  );

  return [
    { d: hips.map((h, i) => polyline([h, knees[i]!, p.feet[i]!])).join(" "), line: LIMB },
    { d: p.feet.map((f) => ellipse(add(f, [9, -6]), 18, 9)).join(" "), fill: INK },
    { d: loop(onTorso(TUNIC)), fill: KHAKI },
    { d: loop(onTorso(TUNIC_SHADE)), fill: KHAKI_SHADE },
    { d: loop(onTorso(TUNIC)), line: LINE },
    { d: [-28, 28].map((x) => polygon(onTorso(pocket(x)))).join(" "), fill: KHAKI, line: FINE },
    { d: [-28, 28].map((x) => polygon(onTorso(flap(x)))).join(" "), fill: KHAKI_SHADE, line: FINE },
    { d: polygon(onTorso(BELT)), fill: LEATHER, line: FINE },
    { d: polygon(onTorso(BUCKLE)), fill: BRASS, line: FINE },
    { d: BUTTONS.map((b) => circle(torso(b), 4.5)).join(" "), fill: BRASS, line: HAIRLINE },
    { d: polyline(onTorso(COLLAR)), line: FINE },
    { d: circle(centre, HEAD), fill: WHITE, line: LINE + 1 },
    {
      d: eyes.map((e) => ellipse(e, 6.5, Math.max(0.8, 8.5 * (1 - p.blink)), headTurn)).join(" "),
      fill: INK,
    },
    { d: brows, line: 6 },
    { d: mouth, line: FINE },
    ...slouchHat((points) => points.map(([x, y]) => head([x * HEAD, y * HEAD])), headTurn),
    { d: shoulders.map((s, i) => polyline([s, elbows[i]!, p.hands[i]!])).join(" "), line: LIMB },
    { d: p.hands.map((h) => circle(h, 11)).join(" "), fill: INK },
  ];
}

const CROWN: readonly Pt[] = [
  [-0.58, -0.6],
  [-0.63, -1.0],
  [-0.47, -1.3],
  [-0.14, -1.4],
  [0.06, -1.28],
  [0.3, -1.4],
  [0.6, -1.27],
  [0.71, -0.96],
  [0.69, -0.6],
];
const CROWN_SHADE: readonly Pt[] = [
  [-0.58, -0.62],
  [-0.63, -1.0],
  [-0.47, -1.28],
  [-0.3, -1.22],
  [-0.36, -0.62],
];
const HATBAND: readonly Pt[] = [
  [-0.61, -0.6],
  [0.7, -0.6],
  [0.71, -0.82],
  [-0.62, -0.82],
];
/** The left brim, pinned up against the crown. */
const PINNED_BRIM: readonly Pt[] = [
  [-0.48, -0.5],
  [-0.82, -0.66],
  [-0.9, -1.12],
  [-0.74, -1.44],
  [-0.52, -1.34],
  [-0.42, -0.9],
];

/** The slouch hat, its left brim pinned up with a badge. `onHead` maps head radii onto the head. */
function slouchHat(onHead: (points: readonly Pt[]) => Pt[], angle: number): Part[] {
  const [brim, badge] = onHead([
    [0.3, -0.58],
    [-0.68, -1.06],
  ]);
  return [
    { d: loop(onHead(CROWN)), fill: HAT },
    { d: loop(onHead(CROWN_SHADE)), fill: HAT_SHADE },
    { d: loop(onHead(CROWN)), line: LINE },
    { d: polygon(onHead(HATBAND)), fill: BAND, line: FINE },
    { d: ellipse(brim!, 1.06 * HEAD, 0.15 * HEAD, angle), fill: HAT, line: LINE },
    { d: loop(onHead(PINNED_BRIM)), fill: HAT, line: LINE },
    { d: circle(badge!, 0.1 * HEAD), fill: BRASS, line: HAIRLINE },
  ];
}
