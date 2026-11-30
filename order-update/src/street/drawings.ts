import {
  curve,
  line,
  loop,
  poly,
  rect,
  ring,
  standing,
  type Pt,
  type Stroke,
} from "../lib/strokes.js";
import { FRONT_Y, KERB_Y } from "../theme.js";

/** A grid of small windows from `origin`: `[columns, rows]`, each `[w, h]`, `gap` apart. */
function windows(origin: Pt, [cols, rows]: Pt, [w, h]: Pt, gap: Pt): Stroke[] {
  return Array.from({ length: cols * rows }, (_, i) =>
    rect(
      origin[0] + (i % cols) * (w + gap[0]),
      origin[1] + Math.floor(i / cols) * (h + gap[1]),
      w,
      h,
    ),
  );
}

/** Four buildings across 1080 px, standing on the back kerb. */
export function buildings(): Stroke[] {
  const b = KERB_Y - 2;
  const scallops = Array.from({ length: 11 }, (_, i): Pt => [500 + i * 29, b - 136 + (i % 2) * 18]);
  return [
    // A flat-roofed block with a door.
    standing(34, 236, b - 300, b),
    line([22, b - 300], [248, b - 300]),
    ...windows([62, b - 266], [3, 3], [34, 46], [26, 26]),
    standing(118, 152, b - 64, b),
    // A tall gabled house with a chimney and a round attic window.
    poly([
      [288, b],
      [288, b - 320],
      [378, b - 400],
      [468, b - 320],
      [468, b],
    ]),
    poly([
      [424, b - 356],
      [424, b - 392],
      [446, b - 392],
      [446, b - 338],
    ]),
    ring([378, b - 340], { rx: 16, points: 10 }),
    ...windows([314, b - 286], [2, 3], [40, 54], [48, 32]),
    // The corner shop: a scalloped awning over a wide window.
    standing(514, 778, b - 236, b),
    line([500, b - 178], [792, b - 178]),
    curve(...scallops),
    line([500, b - 178], [500, b - 136]),
    ...[560, 618, 676, 734].map((x) => line([x, b - 176], [x - 4, b - 128])),
    rect(536, b - 102, 150, 74),
    standing(712, 754, b - 92, b),
    // A narrow block with a rail along its roof.
    standing(828, 1036, b - 360, b),
    ...Array.from({ length: 6 }, (_, i) => line([840 + i * 38, b - 360], [840 + i * 38, b - 384])),
    line([832, b - 384], [1032, b - 384]),
    ...windows([856, b - 324], [3, 4], [34, 48], [28, 28]),
  ];
}

/** Trees, a street lamp and a hedge along 1080 px of pavement. */
export function pavement(): Stroke[] {
  const k = KERB_Y;
  const hedge: Pt[] = [
    [586, k],
    [584, k - 40],
    [606, k - 66],
    [640, k - 74],
    [676, k - 64],
    [700, k - 38],
    [700, k],
  ];
  return [
    curve([160, k], [156, k - 60], [160, k - 120]),
    line([157, k - 74], [132, k - 104]),
    ring([160, k - 196], { rx: 84, ry: 80, points: 14, bump: 0.12 }),
    line([430, k], [430, k - 290]),
    curve([430, k - 290], [436, k - 318], [458, k - 326], [478, k - 312]),
    poly(
      [
        [466, k - 312],
        [492, k - 312],
        [486, k - 292],
        [472, k - 292],
      ],
      true,
    ),
    line([414, k], [446, k]),
    loop(hedge.map(([x, y], i): Pt => [x, y - (i % 2) * 6])),
    curve([880, k], [884, k - 70], [880, k - 140]),
    ring([880, k - 238], { rx: 62, ry: 112, points: 14, bump: 0.1, turn: 0.3 }),
  ];
}

/** A dash down the middle of the road every 216 px, over 864 px. */
export const roadMarks = (): Stroke[] =>
  [0, 216, 432, 648].map((x) => line([x, KERB_Y + 102], [x + 78, KERB_Y + 102]));

/** Grass tufts along 1080 px of the front kerb. */
export function verge(): Stroke[] {
  const tuft = (x: number): Stroke[] => [
    line([x, FRONT_Y], [x - 10, FRONT_Y - 26]),
    line([x + 6, FRONT_Y], [x + 8, FRONT_Y - 34]),
    line([x + 12, FRONT_Y], [x + 26, FRONT_Y - 22]),
  ];
  return [90, 470, 810].flatMap(tuft);
}

export const cloud = (x: number, y: number): Stroke =>
  loop([
    [x - 90, y],
    [x - 80, y - 34],
    [x - 40, y - 50],
    [x - 6, y - 80],
    [x + 44, y - 66],
    [x + 70, y - 34],
    [x + 96, y - 20],
    [x + 90, y],
  ]);

/** The kerbs either side of the road, running past both edges of the frame. */
export const kerbs = (width: number): Stroke[] => [
  line([-20, KERB_Y], [width + 20, KERB_Y]),
  line([-20, FRONT_Y], [width + 20, FRONT_Y]),
];
