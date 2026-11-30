import type { Part } from "../components/actor.js";
import { bend, circle, ellipse, loop, polygon, polyline } from "../lib/path.js";
import { add, frameOf, lerp, mix, type Pt } from "../lib/vec.js";
import {
  BEAK,
  EYE,
  FEATHER,
  FEATHER_SHADE,
  FINE,
  LEG,
  LINE,
  SKIN,
  SKIN_SHADE,
  WHITE,
} from "../theme.js";
import { joint } from "./rig.js";

/** An emu in figure units: feet on y = 0, up negative, facing right. */
export interface EmuPose {
  /** The body's centre. */
  readonly body: Pt;
  /** Degrees the body tips forward. */
  readonly tilt: number;
  /** The head's centre. */
  readonly head: Pt;
  /** Degrees the beak turns down from level. */
  readonly nod: number;
  /** The far and near feet. */
  readonly feet: readonly [Pt, Pt];
  /** 0 open to 1 shut. */
  readonly blink: number;
  /** The upper lid's droop, 0 open to 1 shut: half-shut reads as smug. */
  readonly lid: number;
  /** Brow from worried (-1) to determined (1). */
  readonly mood: number;
}

export const EMU_STAND: EmuPose = {
  body: [0, -285],
  tilt: 6,
  head: [150, -540],
  nod: 4,
  feet: [
    [-18, 0],
    [30, 0],
  ],
  blink: 0,
  lid: 0,
  mood: 0,
};

/** `a` eased toward `b` by `t`. */
export function blendEmu(a: EmuPose, b: EmuPose, t: number): EmuPose {
  return {
    body: mix(a.body, b.body, t),
    tilt: lerp(a.tilt, b.tilt, t),
    head: mix(a.head, b.head, t),
    nod: lerp(a.nod, b.nod, t),
    feet: [mix(a.feet[0], b.feet[0], t), mix(a.feet[1], b.feet[1], t)],
    blink: lerp(a.blink, b.blink, t),
    lid: lerp(a.lid, b.lid, t),
    mood: lerp(a.mood, b.mood, t),
  };
}

/** The body's half-width and half-height. */
const RX = 118;
const RY = 80;
const THIGH = 95;
const SHIN = 165;
/** The head and its features are drawn this much larger than life, as the soldiers' heads are. */
const HEAD_SCALE = 1.3;
/** Neck samples from body to head, and how many of them the shaggy ruff covers. */
const NECK_STEPS = 8;
const RUFF = 5;

interface BodyPoint {
  readonly p: Pt;
  readonly tuft: boolean;
}

/** The body's outline in body units: smooth along the back, uneven tufts round the belly and tail. */
const BODY: readonly BodyPoint[] = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const tuft = s > -0.3;
  const tip = 1.06 + ((i * 7) % 5) * 0.025 + (c < -0.3 ? 0.08 : 0);
  const r = tuft ? (i % 2 ? 0.9 : tip) : 1;
  // The rear hangs lower and longer, as an emu's tail feathers do.
  const droop = c < 0 ? -c * Math.max(0, s + 0.4) * 26 : 0;
  return { p: [c * RX * r * (c < 0 ? 1.1 : 1), s * RY * r + droop], tuft };
});
const BELLY = BODY.filter(({ p }) => p[1] > RY * 0.2).map(({ p }) => p);
/** Feather strands on the body, each a short hooked stroke from its point. */
const STRANDS: readonly Pt[] = [
  [-20, -34],
  [34, -14],
  [-66, -2],
  [-4, 22],
  [-92, 30],
];

/** The crest of fluff on the crown, the beak and the eye, in head units about the head's centre. */
const CREST: readonly Pt[] = [
  [-31, 2],
  [-36, -12],
  [-26, -15],
  [-27, -27],
  [-14, -23],
  [-8, -31],
  [2, -24],
  [14, -23],
  [8, -14],
  [-12, -10],
];
const BILL: readonly Pt[] = [
  [22, -9],
  [42, -5],
  [58, 2],
  [42, 7],
  [22, 10],
];
const EYE_AT: Pt = [4, -6];
const EYE_R = 10;
/** The lid is a touch wider than the eye, so its edge covers the eye's outline. */
const LID_R = 10.5;

/** Points along the neck's centre line from `base` to `head`, its normal and half-width there. */
function neckLine(base: Pt, head: Pt): { p: Pt; normal: Pt; w: number }[] {
  const ctrl: Pt = [base[0] + (head[0] - base[0]) * 0.15, head[1] + (base[1] - head[1]) * 0.45];
  return Array.from({ length: NECK_STEPS + 1 }, (_, i) => {
    const t = i / NECK_STEPS;
    const p = mix(mix(base, ctrl, t), mix(ctrl, head, t), t);
    const dx = 2 * (1 - t) * (ctrl[0] - base[0]) + 2 * t * (head[0] - ctrl[0]);
    const dy = 2 * (1 - t) * (ctrl[1] - base[1]) + 2 * t * (head[1] - ctrl[1]);
    const len = Math.hypot(dx, dy) || 1;
    return { p, normal: [-dy / len, dx / len], w: 22 - 9 * t };
  });
}

export function emu(pose: EmuPose): Part[] {
  const body = frameOf(pose.body, pose.tilt);
  const turned = frameOf(pose.head, pose.nod);
  const head = ([x, y]: Pt) => turned([x * HEAD_SCALE, y * HEAD_SCALE]);

  const neck = neckLine(body([RX * 0.5, -RY * 0.25]), pose.head);
  const side = (k: number) =>
    neck.map(({ p, normal, w }): Pt => [p[0] + normal[0] * w * k, p[1] + normal[1] * w * k]);
  const tube = loop([...side(-1), ...side(1).reverse()]);
  const tubeShade = loop([...side(1), ...side(0.3).reverse()]);

  // Shaggy feathers over the lower neck, hanging down at their tips and tapering to a point.
  const ruffEdge = (k: number) =>
    neck.slice(0, RUFF).map(({ p, normal, w }, i): Pt => {
      const tip = i % 2 === 0;
      const r = w * k * (1.9 - (i / RUFF) * 0.8) * (tip ? 1 : 0.78);
      return [p[0] + normal[0] * r, p[1] + normal[1] * r + (tip ? 10 : 0)];
    });
  const ruff = [...ruffEdge(-1), neck[RUFF + 1]!.p, ...ruffEdge(1).reverse()];

  const hips: Pt[] = [body([0, RY * 0.55]), body([22, RY * 0.6])];
  const legs = [
    ...hips.map((h, i) => polyline([h, joint(h, pose.feet[i]!, THIGH, SHIN, 1), pose.feet[i]!])),
    ...pose.feet.map(
      (f) =>
        `${polyline([add(f, [-14, -2]), f, add(f, [36, 0])])} ${polyline([f, add(f, [26, 8])])}`,
    ),
  ].join(" ");

  const outline = loop(
    BODY.map(({ p }) => body(p)),
    (i) => BODY[i]!.tuft && BODY[(i + 1) % BODY.length]!.tuft,
  );
  const bellyShade = polygon([
    ...BELLY.map(body),
    ...BELLY.map(([x, y]): Pt => body([x * 0.8, y * 0.35])).reverse(),
  ]);
  const strands = STRANDS.map(([x, y]) =>
    bend(body([x, y]), body([x - 6, y + 14]), body([x - 24, y + 20])),
  ).join(" ");

  const lidEdge = EYE_AT[1] - EYE_R + 2 * EYE_R * Math.max(pose.lid, pose.blink);
  const lid = Array.from({ length: 13 }, (_, i): Pt => {
    const a = Math.PI + (i / 12) * Math.PI;
    return head([
      EYE_AT[0] + Math.cos(a) * LID_R,
      Math.min(lidEdge, EYE_AT[1] + Math.sin(a) * LID_R),
    ]);
  });
  const m = pose.mood * 4;

  return [
    { d: legs, line: LINE + 8 },
    { d: legs, line: LINE - 1, lineColor: LEG },
    { d: tube, fill: SKIN },
    { d: tubeShade, fill: SKIN_SHADE },
    { d: tube, line: LINE },
    { d: outline, fill: FEATHER },
    { d: bellyShade, fill: FEATHER_SHADE },
    { d: outline, line: LINE },
    { d: strands, line: FINE },
    { d: polygon(ruff), fill: FEATHER },
    { d: polyline(ruff), line: LINE },
    { d: ellipse(pose.head, 30 * HEAD_SCALE, 24 * HEAD_SCALE, pose.nod), fill: SKIN, line: LINE },
    { d: polygon(CREST.map(head)), fill: FEATHER, line: FINE },
    { d: loop(BILL.map(head)), fill: BEAK, line: LINE },
    { d: circle(head(EYE_AT), EYE_R * HEAD_SCALE), fill: WHITE, line: FINE },
    { d: ellipse(head([7, -5]), 4.5 * HEAD_SCALE, 5.5 * HEAD_SCALE, pose.nod), fill: EYE },
    { d: polygon(lid), fill: SKIN, line: FINE },
    { d: polyline([head([-8, -21 - m]), head([14, -21 + m])]), line: FINE },
  ];
}
