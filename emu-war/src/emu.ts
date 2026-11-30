import {
  add,
  bend,
  circle,
  ellipse,
  frameOf,
  joint,
  loop,
  mix,
  poly,
  pt,
  type Part,
  type Pt,
} from "./ink.js";
import {
  BEAK,
  FEATHER,
  FEATHER_SHADE,
  FINE,
  LIMB,
  LINE,
  SKIN,
  SKIN_SHADE,
  WHITE,
  type Hex,
} from "./theme.js";

/** An emu in figure units: feet on y = 0, up negative, facing right. */
export interface EmuPose {
  readonly body: Pt;
  /** Degrees the body tips forward. */
  readonly tilt: number;
  /** The head's centre, and how far the beak turns down from level, in degrees. */
  readonly head: Pt;
  readonly nod: number;
  /** The far and near feet. */
  readonly feet: readonly [Pt, Pt];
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

const RX = 118;
const RY = 80;
const THIGH = 95;
const SHIN = 165;
const POINTS = 22;
/** The head and its features are drawn this much larger than life, as the soldiers' heads are. */
const HEAD_SCALE = 1.3;
/** Legs are drawn as a grey line inside a thicker ink one. */
const LEG: Hex = "#857A6C";

/** The body's outline in body units: smooth along the back, uneven tufts round the belly and tail. */
const OUTLINE: { p: Pt; tuft: boolean }[] = Array.from({ length: POINTS }, (_, i) => {
  const a = (i / POINTS) * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const tuft = s > -0.3;
  const tip = 1.06 + ((i * 7) % 5) * 0.025 + (c < -0.3 ? 0.08 : 0);
  const r = tuft ? (i % 2 ? 0.9 : tip) : 1;
  // The rear hangs lower and longer, as an emu's tail feathers do.
  const droop = c < 0 ? -c * Math.max(0, s + 0.4) * 26 : 0;
  return { p: [c * RX * r * (c < 0 ? 1.1 : 1), s * RY * r + droop], tuft };
});

/** A closed outline, with straight edges between tufts and smooth curves elsewhere. */
function shaggy(points: readonly { p: Pt; tuft: boolean }[]): string {
  const n = points.length;
  const at = (i: number) => points[((i % n) + n) % n]!;
  let d = `M ${pt(at(0).p)}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1).p, at(i).p, at(i + 1).p, at(i + 2).p];
    if (at(i).tuft && at(i + 1).tuft) {
      d += ` L ${pt(p2)}`;
    } else {
      const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${pt(c1)} ${pt(c2)} ${pt(p2)}`;
    }
  }
  return `${d} Z`;
}

/** Points along the neck's centre line, and its half-width there. */
function neckLine(base: Pt, head: Pt, steps: number): { p: Pt; n: Pt; w: number }[] {
  const ctrl: Pt = [base[0] + (head[0] - base[0]) * 0.15, head[1] + (base[1] - head[1]) * 0.45];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const p = mix(mix(base, ctrl, t), mix(ctrl, head, t), t);
    const d = [
      2 * (1 - t) * (ctrl[0] - base[0]) + 2 * t * (head[0] - ctrl[0]),
      2 * (1 - t) * (ctrl[1] - base[1]) + 2 * t * (head[1] - ctrl[1]),
    ];
    const len = Math.hypot(d[0]!, d[1]!) || 1;
    return { p, n: [-d[1]! / len, d[0]! / len], w: 22 - 9 * t };
  });
}

export function emu(p: EmuPose): Part[] {
  const body = frameOf(p.body, p.tilt);
  const turned = frameOf(p.head, p.nod);
  const head = ([x, y]: Pt) => turned([x * HEAD_SCALE, y * HEAD_SCALE]);
  const base = body([RX * 0.5, -RY * 0.25]);
  const neck = neckLine(base, p.head, 8);
  const side = (k: number) =>
    neck.map(({ p: c, n, w }): Pt => [c[0] + n[0] * w * k, c[1] + n[1] * w * k]);
  const tube = [...side(-1), ...side(1).reverse()];

  // Shaggy feathers over the lower neck, hanging down at their tips and tapering to a point.
  const ruffLen = 5;
  const edge = (k: number) =>
    neck.slice(0, ruffLen).map(({ p: c, n, w }, i): Pt => {
      const taper = 1.9 - (i / ruffLen) * 0.8;
      const tip = i % 2 === 0;
      const r = w * k * taper * (tip ? 1 : 0.78);
      return [c[0] + n[0] * r, c[1] + n[1] * r + (tip ? 10 : 0)];
    });
  const ruffTip = neck[ruffLen + 1]!.p;
  const ruffFront = edge(-1);
  const ruffBack = edge(1);
  const ruff = [...ruffFront, ruffTip, ...ruffBack.reverse()];

  const hips: Pt[] = [body([0, RY * 0.55]), body([22, RY * 0.6])];
  const knees = hips.map((h, i) => joint(h, p.feet[i]!, THIGH, SHIN, 1));
  const legs =
    [0, 1].map((i) => `M ${pt(hips[i]!)} L ${pt(knees[i]!)} L ${pt(p.feet[i]!)}`).join(" ") +
    p.feet
      .map(
        (f) =>
          ` M ${pt(add(f, [-14, -2]))} L ${pt(f)} L ${pt(add(f, [36, 0]))} M ${pt(f)} L ${pt(add(f, [26, 8]))}`,
      )
      .join("");

  const outline = OUTLINE.map(({ p: q, tuft }) => ({ p: body(q), tuft }));
  const belly = OUTLINE.filter(({ p: q }) => q[1] > RY * 0.2).map(({ p: q }) => q);
  const shade = [
    ...belly.map(body),
    ...belly.map(([x, y]): Pt => body([x * 0.8, y * 0.35])).reverse(),
  ];
  const strands = (
    [
      [-20, -34],
      [34, -14],
      [-66, -2],
      [-4, 22],
      [-92, 30],
    ] as Pt[]
  )
    .map(([x, y]) => bend(body([x, y]), body([x - 6, y + 14]), body([x - 24, y + 20])))
    .join(" ");

  const lidY = -6 - 10 + 20 * Math.max(p.lid, p.blink);
  const lid = Array.from({ length: 13 }, (_, i): Pt => {
    const a = Math.PI + (i / 12) * Math.PI;
    return head([4 + Math.cos(a) * 10.5, Math.min(lidY, -6 + Math.sin(a) * 10.5)]);
  });
  const m = p.mood * 4;
  const H = HEAD_SCALE;

  return [
    { d: legs, line: LIMB + 8 },
    { d: legs, line: LIMB - 1, paint: LEG },
    { d: loop(tube), fill: SKIN },
    { d: loop([...side(1), ...side(0.3).reverse()]), fill: SKIN_SHADE },
    { d: loop(tube), line: LINE },
    { d: shaggy(outline), fill: FEATHER },
    { d: poly(shade), fill: FEATHER_SHADE },
    { d: shaggy(outline), line: LINE },
    { d: strands, line: FINE },
    { d: poly(ruff), fill: FEATHER },
    { d: poly([...ruffFront, ruffTip, ...ruffBack], false), line: LINE },
    { d: ellipse(p.head, 30 * H, 24 * H, p.nod), fill: SKIN, line: LINE },
    {
      d: poly(
        (
          [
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
          ] as Pt[]
        ).map(head),
      ),
      fill: FEATHER,
      line: FINE,
    },
    {
      d: loop(
        (
          [
            [22, -9],
            [42, -5],
            [58, 2],
            [42, 7],
            [22, 10],
          ] as Pt[]
        ).map(head),
      ),
      fill: BEAK,
      line: LINE,
    },
    { d: circle(head([4, -6]), 10 * H), fill: WHITE, line: FINE },
    { d: ellipse(head([7, -5]), 4.5 * H, 5.5 * H, p.nod), fill: "#1A120C" },
    { d: poly(lid), fill: SKIN, line: FINE },
    { d: `M ${pt(head([-8, -21 - m]))} L ${pt(head([14, -21 + m]))}`, line: 5 },
  ];
}

/**
 * A running stride at `phase` (0..1 per two steps): each foot pushes back along the ground for
 * half the cycle and swings forward through the air for the other half.
 */
export function stride(phase: number, length: number): Pick<EmuPose, "feet"> & { bob: number } {
  const foot = (offset: number): Pt => {
    const t = (((phase + offset) % 1) + 1) % 1;
    if (t < 0.5) return [length / 2 - (t / 0.5) * length, 0];
    const s = (t - 0.5) / 0.5;
    return [-length / 2 + s * length, -Math.sin(Math.PI * s) * 70];
  };
  return { feet: [foot(0), foot(0.5)], bob: Math.abs(Math.sin(phase * Math.PI * 2)) };
}
