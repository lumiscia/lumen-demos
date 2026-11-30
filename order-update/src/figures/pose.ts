import { curve, dot, line, poly, ring, type Pt, type Stroke } from "../lib/strokes.js";

/** The courier's drawing at one point of the pedal stroke, split by how it is inked. */
export interface Pose {
  /** The far leg and crank, in a paler ink behind the bike. */
  readonly far: readonly Stroke[];
  readonly bike: readonly Stroke[];
  readonly spokes: readonly Stroke[];
  /** The parcel's outline, filled, and the tape lines on it. */
  readonly parcel: readonly Stroke[];
  readonly tape: readonly Stroke[];
  readonly basket: readonly Stroke[];
  readonly rider: readonly Stroke[];
}

const polar = (c: Pt, r: number, a: number): Pt => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const offset = (a: Pt, dx: number, dy: number): Pt => [a[0] + dx, a[1] + dy];
const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** The middle joint of a two-bone limb from `from` to `to`, bent to one side. */
function joint(from: Pt, to: Pt, a: number, b: number, bend: 1 | -1): Pt {
  const d = Math.min(Math.hypot(to[0] - from[0], to[1] - from[1]), (a + b) * 0.998);
  const base = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  return polar(from, a, base + bend * Math.acos(Math.max(-1, Math.min(1, cos))));
}

// Local coordinates: the origin is on the road midway between the wheels, y down, riding right.
const WHEEL = 64;
const REAR: Pt = [-120, -WHEEL];
const FRONT: Pt = [122, -WHEEL];
const CRANK_AT: Pt = [-10, -62];
const CRANK = 30;
const SEAT: Pt = [-44, -172];
const HEAD_TOP: Pt = [84, -196];
const HEAD_LOW: Pt = [94, -160];
const GRIP: Pt = [52, -230];
const THIGH = 102;
const SHIN = 100;
const BASKET_FLOOR: Pt = [150, -160];

function wheel(c: Pt, turn: number): { rim: Stroke; spokes: Stroke[] } {
  const spokes = [0, 1, 2].map((k) => {
    const a = turn + (k * Math.PI) / 3;
    return line(polar(c, WHEEL - 8, a), polar(c, WHEEL - 8, a + Math.PI));
  });
  return { rim: ring(c, { rx: WHEEL, points: 16 }), spokes };
}

function leg(hip: Pt, pedal: Pt): Stroke {
  const ankle = offset(pedal, -6, -8);
  const knee = joint(hip, ankle, THIGH, SHIN, -1);
  return poly([hip, knee, ankle, offset(pedal, 22, 0)]);
}

/** The parcel standing in the basket, tipped by `tilt` radians, and the tape across it. */
function parcel(base: Pt, tilt: number): { box: Stroke; tape: Stroke[] } {
  const [w, h] = [84, 82];
  const corner = (x: number, y: number): Pt => [
    base[0] + x * Math.cos(tilt) - y * Math.sin(tilt),
    base[1] + x * Math.sin(tilt) + y * Math.cos(tilt),
  ];
  const [bl, tl, tr, br] = [
    corner(-w / 2, 0),
    corner(-w / 2, -h),
    corner(w / 2, -h),
    corner(w / 2, 0),
  ];
  return {
    box: poly([bl, tl, tr, br], true),
    tape: [
      line(between(tl, tr, 0.5), between(bl, br, 0.62)),
      line(between(tl, bl, 0.24), between(tr, br, 0.24)),
    ],
  };
}

/** Pose `i` of `count` around one turn of the cranks. */
export function pose(i: number, count: number): Pose {
  const crank = (i / count) * Math.PI * 2;
  const pedal = polar(CRANK_AT, CRANK, crank);
  const farPedal = polar(CRANK_AT, CRANK, crank + Math.PI);
  // The rider sinks a little on each downstroke; the parcel hops a beat behind.
  const bob = 3.5 * Math.cos(crank * 2);
  const hop = -7 * Math.max(0, Math.sin(crank * 2 - 0.7));
  const tilt = 0.05 * Math.sin(crank * 2 + 0.9);

  const hip: Pt = [-60, -230 + bob];
  const shoulder: Pt = [8, -342 + bob];
  const head: Pt = [30, -386 + bob];
  const elbow = joint(offset(shoulder, 2, 4), GRIP, 58, 58, 1);

  // Spokes turn 24° a drawing, so a full turn of the cranks brings them back to the first.
  const rear = wheel(REAR, crank * (2 / 3));
  const front = wheel(FRONT, crank * (2 / 3) + 0.4);
  const { box, tape } = parcel(offset(BASKET_FLOOR, 0, hop), tilt);

  return {
    far: [
      leg(hip, farPedal),
      line(CRANK_AT, farPedal),
      // Shadows where the tyres meet the road.
      line([REAR[0] - 40, 6], [REAR[0] + 34, 6]),
      line([FRONT[0] - 34, 6], [FRONT[0] + 40, 6]),
    ],
    bike: [
      rear.rim,
      front.rim,
      ring(CRANK_AT, { rx: 15, points: 10 }),
      line(CRANK_AT, REAR, SEAT),
      line(CRANK_AT, [-52, -208]),
      line(SEAT, HEAD_TOP),
      line(CRANK_AT, HEAD_LOW),
      line(HEAD_TOP, HEAD_LOW),
      curve(HEAD_LOW, [104, -120], FRONT),
      curve([-78, -214], [-58, -216], [-38, -211]),
      curve(HEAD_TOP, [84, -220], [66, -232], [44, -228]),
      line(CRANK_AT, pedal),
    ],
    spokes: [...rear.spokes, ...front.spokes, dot(REAR), dot(FRONT)],
    parcel: [box],
    tape,
    basket: [
      poly([
        [102, -192],
        [106, -146],
        [194, -146],
        [198, -192],
      ]),
      line([104, -170], [196, -170]),
      line([150, -146], FRONT),
      line([102, -184], [90, -180]),
    ],
    rider: [
      leg(hip, pedal),
      curve(hip, [-34, -282 + bob], shoulder, offset(head, -12, 22)),
      ring(head, { rx: 27, points: 12 }),
      curve(
        offset(head, -28, -6),
        offset(head, -18, -30),
        offset(head, 8, -36),
        offset(head, 28, -20),
        offset(head, 30, -10),
      ),
      line(offset(head, 26, -10), offset(head, 54, -8)),
      dot(offset(head, 14, -2)),
      curve(offset(head, 8, 12), offset(head, 15, 15), offset(head, 22, 11)),
      poly([offset(shoulder, 2, 4), elbow, GRIP]),
    ],
  };
}
