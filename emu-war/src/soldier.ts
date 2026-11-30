import {
  add,
  bend,
  circle,
  ellipse,
  frameOf,
  joint,
  loop,
  poly,
  pt,
  rot,
  type Part,
  type Pt,
} from "./ink.js";
import {
  BAND,
  BRASS,
  FINE,
  HAT,
  HAT_SHADE,
  INK,
  KHAKI,
  KHAKI_SHADE,
  LEATHER,
  LIMB,
  LINE,
  WHITE,
} from "./theme.js";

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
  readonly blink: number;
  /** The hands of the left and right arm as drawn. */
  readonly hands: readonly [Pt, Pt];
  readonly feet: readonly [Pt, Pt];
  /** Which way each elbow bends: positive bends the arm clockwise from shoulder to hand. */
  readonly elbows: readonly [number, number];
}

const HEAD = 74;
const TORSO = 165;
const UPPER = 70;
const FORE = 68;
const THIGH = 92;
const SHIN = 90;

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

/** The tunic's outline around the hips, flared at the hem. */
const TUNIC: Pt[] = [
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
const TUNIC_SHADE: Pt[] = [
  [-52, -154],
  [-57, -110],
  [-50, -42],
  [-60, 16],
  [-34, 20],
  [-30, -42],
  [-34, -110],
  [-30, -158],
];

export function soldier(p: SoldierPose): Part[] {
  const torso = frameOf(p.hip, p.lean);
  const at = (points: readonly Pt[]) => points.map(torso);
  const neck = torso([0, -TORSO + 4]);
  const centre = rot(add(neck, [0, -HEAD + 6]), neck, p.lean + p.tilt);
  const head = frameOf(centre, p.lean + p.tilt);
  const R = HEAD;
  const hr = (points: readonly Pt[]) => points.map(([x, y]) => head([x * R, y * R]));

  const shoulders: [Pt, Pt] = [torso([-44, -146]), torso([44, -146])];
  const elbows = shoulders.map((s, i) =>
    joint(s, p.hands[i]!, UPPER, FORE, p.elbows[i]! >= 0 ? 1 : -1),
  );
  const hips: [Pt, Pt] = [add(p.hip, [-20, 0]), add(p.hip, [20, 0])];
  const knees = hips.map((h, i) => joint(h, p.feet[i]!, THIGH, SHIN, -1));

  const eyes: Pt[] = [-15, 15].map((dx) => head([p.look[0] + dx, p.look[1] - 4]));
  const m = p.mood * 4.5;
  const brows = [
    `M ${pt(head([p.look[0] - 25, p.look[1] - 25 - m]))} L ${pt(head([p.look[0] - 7, p.look[1] - 25 + m]))}`,
    `M ${pt(head([p.look[0] + 7, p.look[1] - 25 + m]))} L ${pt(head([p.look[0] + 25, p.look[1] - 25 - m]))}`,
  ].join(" ");
  const mouth = [p.look[0], p.look[1] + 30] as const;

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

  return [
    {
      d: [0, 1].map((i) => `M ${pt(hips[i]!)} L ${pt(knees[i]!)} L ${pt(p.feet[i]!)}`).join(" "),
      line: LIMB,
    },
    { d: p.feet.map((f) => ellipse(add(f, [9, -6]), 18, 9)).join(" "), fill: INK },
    { d: loop(at(TUNIC)), fill: KHAKI },
    { d: loop(at(TUNIC_SHADE)), fill: KHAKI_SHADE },
    { d: loop(at(TUNIC)), line: LINE },
    { d: [poly(at(pocket(-28))), poly(at(pocket(28)))].join(" "), fill: KHAKI, line: FINE },
    { d: [poly(at(flap(-28))), poly(at(flap(28)))].join(" "), fill: KHAKI_SHADE, line: FINE },
    {
      d: poly(
        at([
          [-51, -36],
          [51, -36],
          [52, -14],
          [-53, -14],
        ]),
      ),
      fill: LEATHER,
      line: FINE,
    },
    {
      d: poly(
        at([
          [-10, -39],
          [10, -39],
          [10, -11],
          [-10, -11],
        ]),
      ),
      fill: BRASS,
      line: FINE,
    },
    {
      d: (
        [
          [-28, -121],
          [28, -121],
          [0, -144],
          [0, -100],
          [0, -66],
        ] as Pt[]
      )
        .map((b) => circle(torso(b), 4.5))
        .join(" "),
      fill: BRASS,
      line: 3,
    },
    {
      d: `M ${pt(torso([-24, -TORSO]))} L ${pt(torso([0, -138]))} L ${pt(torso([24, -TORSO]))}`,
      line: FINE,
    },
    { d: circle(centre, R), fill: WHITE, line: LINE + 1 },
    {
      d: eyes
        .map((e) => ellipse(e, 6.5, Math.max(0.8, 8.5 * (1 - p.blink)), p.lean + p.tilt))
        .join(" "),
      fill: INK,
    },
    { d: brows, line: 6 },
    {
      d: bend(
        head([mouth[0] - 8, mouth[1]]),
        head([mouth[0], mouth[1] + p.smile * 9]),
        head([mouth[0] + 8, mouth[1]]),
      ),
      line: 5,
    },
    ...hat(hr, p.lean + p.tilt),
    {
      d: [0, 1]
        .map((i) => `M ${pt(shoulders[i]!)} L ${pt(elbows[i]!)} L ${pt(p.hands[i]!)}`)
        .join(" "),
      line: LIMB,
    },
    { d: p.hands.map((h) => circle(h, 11)).join(" "), fill: INK },
  ];
}

/** The slouch hat, its left brim pinned up with a badge, in head radii. */
function hat(hr: (points: readonly Pt[]) => Pt[], angle: number): Part[] {
  const crown: Pt[] = [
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
  const brim = hr([[0.3, -0.58]])[0]!;
  return [
    { d: loop(hr(crown)), fill: HAT },
    {
      d: loop(
        hr([
          [-0.58, -0.62],
          [-0.63, -1.0],
          [-0.47, -1.28],
          [-0.3, -1.22],
          [-0.36, -0.62],
        ]),
      ),
      fill: HAT_SHADE,
    },
    { d: loop(hr(crown)), line: LINE },
    {
      d: poly(
        hr([
          [-0.61, -0.6],
          [0.7, -0.6],
          [0.71, -0.82],
          [-0.62, -0.82],
        ]),
      ),
      fill: BAND,
      line: FINE,
    },
    { d: ellipse(brim, 1.06 * HEAD, 0.15 * HEAD, angle), fill: HAT, line: LINE },
    {
      d: loop(
        hr([
          [-0.48, -0.5],
          [-0.82, -0.66],
          [-0.9, -1.12],
          [-0.74, -1.44],
          [-0.52, -1.34],
          [-0.42, -0.9],
        ]),
      ),
      fill: HAT,
      line: LINE,
    },
    { d: circle(hr([[-0.68, -1.06]])[0]!, 0.1 * HEAD), fill: BRASS, line: 3 },
  ];
}

/** A walking stride at `phase` (0..1 per two steps) of `stride` figure units, slumped or upright. */
export function walk(
  phase: number,
  stride: number,
): Pick<SoldierPose, "feet" | "hip"> & { swing: number } {
  const step = (offset: number): Pt => {
    const t = (((phase + offset) % 1) + 1) % 1;
    if (t < 0.5) return [stride / 2 - (t / 0.5) * stride, 0];
    const s = (t - 0.5) / 0.5;
    return [-stride / 2 + s * stride, -Math.sin(Math.PI * s) * 22];
  };
  const bob = Math.abs(Math.cos(phase * Math.PI * 2)) * 6;
  return { feet: [step(0), step(0.5)], hip: [0, -170 - bob], swing: Math.sin(phase * Math.PI * 2) };
}
