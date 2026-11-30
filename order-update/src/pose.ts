import { curve, dot, line, poly, ring, type Pt, type Stroke } from "./boil.js";

/** The courier's drawing at one point of the pedal stroke, split by how it is inked. */
export interface Pose {
  /** The far leg and crank, in a paler ink behind the bike. */
  readonly far: Stroke[];
  readonly bike: Stroke[];
  readonly spokes: Stroke[];
  /** The parcel's outline, filled, and the tape and lid lines on it. */
  readonly parcel: Stroke[];
  readonly tape: Stroke[];
  readonly basket: Stroke[];
  readonly rider: Stroke[];
}

const polar = (c: Pt, r: number, a: number): Pt => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const add = (a: Pt, dx: number, dy: number): Pt => [a[0] + dx, a[1] + dy];

/** The middle joint of a two-bone limb from `from` to `to`, bent to one side. */
function joint(from: Pt, to: Pt, a: number, b: number, bend: 1 | -1): Pt {
  const d = Math.min(Math.hypot(to[0] - from[0], to[1] - from[1]), (a + b) * 0.998);
  const base = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  return polar(from, a, base + bend * Math.acos(Math.max(-1, Math.min(1, cos))));
}

/** A box `w` by `h` standing on `base`, tipped by `tilt` radians about it. */
function box(base: Pt, w: number, h: number, tilt: number): Pt[] {
  const corners: Pt[] = [
    [-w / 2, 0],
    [-w / 2, -h],
    [w / 2, -h],
    [w / 2, 0],
  ];
  return corners.map(([x, y]): Pt => [
    base[0] + x * Math.cos(tilt) - y * Math.sin(tilt),
    base[1] + x * Math.sin(tilt) + y * Math.cos(tilt),
  ]);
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

function wheel(c: Pt, turn: number): { rim: Stroke; spokes: Stroke[] } {
  const spokes = [0, 1, 2].map((k) => {
    const a = turn + (k * Math.PI) / 3;
    return line(polar(c, WHEEL - 8, a), polar(c, WHEEL - 8, a + Math.PI));
  });
  return { rim: ring(c, WHEEL, WHEEL, 16), spokes };
}

function leg(hip: Pt, pedal: Pt): Stroke {
  const ankle = add(pedal, -6, -8);
  const knee = joint(hip, ankle, THIGH, SHIN, -1);
  return poly([hip, knee, ankle, add(pedal, 22, 0)]);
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
  const elbow = joint(add(shoulder, 2, 4), GRIP, 58, 58, 1);

  // Spokes turn 24° a drawing, so a full turn of the cranks brings them back to the first.
  const rear = wheel(REAR, crank * (2 / 3));
  const front = wheel(FRONT, crank * (2 / 3) + 0.4);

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
      ring(CRANK_AT, 15, 15, 10),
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
    parcel: [poly(box([150, -160 + hop], 84, 82, tilt), true)],
    tape: (() => {
      const [bl, tl, tr, br] = box([150, -160 + hop], 84, 82, tilt);
      const mid = (a: Pt, b: Pt, t: number): Pt => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
      ];
      return [
        line(mid(tl!, tr!, 0.5), mid(bl!, br!, 0.62)),
        line(mid(tl!, bl!, 0.24), mid(tr!, br!, 0.24)),
      ];
    })(),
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
      curve(hip, [-34, -282 + bob], shoulder, add(head, -12, 22)),
      ring(head, 27, 27, 12),
      curve(
        add(head, -28, -6),
        add(head, -18, -30),
        add(head, 8, -36),
        add(head, 28, -20),
        add(head, 30, -10),
      ),
      line(add(head, 26, -10), add(head, 54, -8)),
      dot(add(head, 14, -2)),
      curve(add(head, 8, 12), add(head, 15, 15), add(head, 22, 11)),
      poly([add(shoulder, 2, 4), elbow, GRIP]),
    ],
  };
}
