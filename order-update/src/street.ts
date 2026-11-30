import { ease, frame, mod, nodes as n, sin, tween, vec2 } from "@lumiscia/lumen-shared";

import {
  boil,
  curve,
  ink,
  line,
  loop,
  moved,
  poly,
  rect,
  ring,
  sketch,
  sketchEach,
  stack,
  type Layer,
  type Pt,
  type Stroke,
} from "./boil.js";
import {
  FRAMES,
  FRONT_Y,
  INK_FAINT,
  INK_MID,
  INK_SOFT,
  KERB_Y,
  LINE,
  LINE_FINE,
  SCROLL,
  SCROLL_AT,
  SCROLL_LEN,
  SKY,
  W,
  type Hex,
} from "./theme.js";

const scroll = tween(0, SCROLL, SCROLL_AT, SCROLL_LEN, ease.inOutSine);

/** A grid of small windows. */
function windows(
  x: number,
  y: number,
  cols: number,
  rows: number,
  w: number,
  h: number,
  gx: number,
  gy: number,
): Stroke[] {
  return Array.from({ length: cols * rows }, (_, i) =>
    rect(x + (i % cols) * (w + gx), y + Math.floor(i / cols) * (h + gy), w, h),
  );
}

/** Four buildings across one screen width, standing on the back kerb. */
function buildings(): Stroke[] {
  const b = KERB_Y - 2;
  const scallops = Array.from({ length: 11 }, (_, i): Pt => [500 + i * 29, b - 136 + (i % 2) * 18]);
  return [
    // A flat-roofed block with a door.
    poly([
      [34, b],
      [34, b - 300],
      [236, b - 300],
      [236, b],
    ]),
    line([22, b - 300], [248, b - 300]),
    ...windows(62, b - 266, 3, 3, 34, 46, 26, 26),
    poly([
      [118, b],
      [118, b - 64],
      [152, b - 64],
      [152, b],
    ]),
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
    ring([378, b - 340], 16, 16, 10),
    ...windows(314, b - 286, 2, 3, 40, 54, 48, 32),
    // The corner shop: a scalloped awning over a wide window.
    poly([
      [514, b],
      [514, b - 236],
      [778, b - 236],
      [778, b],
    ]),
    line([500, b - 178], [792, b - 178]),
    curve(...scallops),
    line([500, b - 178], [500, b - 136]),
    ...[560, 618, 676, 734].map((x) => line([x, b - 176], [x - 4, b - 128])),
    rect(536, b - 102, 150, 74),
    poly([
      [712, b],
      [712, b - 92],
      [754, b - 92],
      [754, b],
    ]),
    // A narrow block with a rail along its roof.
    poly([
      [828, b],
      [828, b - 360],
      [1036, b - 360],
      [1036, b],
    ]),
    ...Array.from({ length: 6 }, (_, i) => line([840 + i * 38, b - 360], [840 + i * 38, b - 384])),
    line([832, b - 384], [1032, b - 384]),
    ...windows(856, b - 324, 3, 4, 34, 48, 28, 28),
  ];
}

/** Trees, a street lamp and a hedge along the pavement. */
function pavement(): Stroke[] {
  const k = KERB_Y;
  return [
    curve([160, k], [156, k - 60], [160, k - 120]),
    line([157, k - 74], [132, k - 104]),
    ring([160, k - 196], 84, 80, 14, 0.12),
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
    loop(
      (
        [
          [586, k],
          [584, k - 40],
          [606, k - 66],
          [640, k - 74],
          [676, k - 64],
          [700, k - 38],
          [700, k],
        ] as Pt[]
      ).map(([x, y], i): Pt => [x, y - (i % 2) * 6]),
    ),
    curve([880, k], [884, k - 70], [880, k - 140]),
    ring([880, k - 238], 62, 112, 14, 0.1, 0.3),
  ];
}

/** A dash down the middle of the road every 216 px. */
const roadMarks = (): Stroke[] =>
  [0, 216, 432, 648].map((x) => line([x, KERB_Y + 102], [x + 78, KERB_Y + 102]));

/** Grass tufts and pebbles along the front kerb. */
function verge(): Stroke[] {
  const tuft = (x: number): Stroke[] => [
    line([x, FRONT_Y], [x - 10, FRONT_Y - 26]),
    line([x + 6, FRONT_Y], [x + 8, FRONT_Y - 34]),
    line([x + 12, FRONT_Y], [x + 26, FRONT_Y - 22]),
  ];
  return [...tuft(90), ...tuft(470), ...tuft(810)];
}

interface Band {
  readonly strokes: Stroke[];
  /** The width the drawing repeats over. */
  readonly tile: number;
  /** How fast it passes relative to the road. */
  readonly depth: number;
  readonly paint: Hex;
  readonly width: number;
  /** Draws a sky halo under the lines and fills closed outlines with sky, hiding what is behind. */
  readonly solid?: boolean;
  readonly seed: number;
}

/**
 * A drawing repeated along the street and scrolled at its depth. The total scroll moves every band
 * a whole number of tiles, so the last frame lines up with the first.
 */
function band(spec: Band): Layer {
  if ((SCROLL * spec.depth) % spec.tile !== 0)
    throw new Error(`band of ${spec.tile} px does not loop at depth ${spec.depth}`);
  const copies = Array.from({ length: Math.ceil(W / spec.tile) + 2 }, (_, k) =>
    moved(spec.strokes, (k - 1) * spec.tile),
  );
  const position = vec2(mod(scroll.mul(spec.depth), spec.tile).mul(-1), 0);
  return boil((v) => {
    const parts = copies.flatMap((strokes) =>
      sketchEach(strokes, v, spec.seed).map((data, i) => ({ data, closed: strokes[i]!.closed })),
    );
    const data = parts.map((p) => p.data).join(" ");
    if (!spec.solid) return ink(data, { paint: spec.paint, width: spec.width, position });
    const fills = parts
      .filter((p) => p.closed)
      .map((p) => p.data)
      .join(" ");
    return stack(
      ink(data, { paint: SKY, width: spec.width + 14, position }),
      n.path({ data: fills, fill_paint: SKY, position }),
      ink(data, { paint: spec.paint, width: spec.width, position }),
    );
  });
}

/** Two clouds that bob in place over the loop. */
function clouds(): Layer {
  const cloud = (x: number, y: number): Stroke =>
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
  const drift = (phase: number, by: number) =>
    vec2(sin(frame.mul((Math.PI * 2) / FRAMES).add(phase)).mul(by), 0);
  return stack(
    boil((v) =>
      ink(sketch([cloud(300, KERB_Y - 400)], v, 40), {
        paint: INK_SOFT,
        width: LINE_FINE,
        position: drift(0, 18),
      }),
    ),
    boil((v) =>
      ink(sketch([cloud(1000, KERB_Y - 420)], v, 41), {
        paint: INK_SOFT,
        width: LINE_FINE,
        position: drift(2, 14),
      }),
    ),
  );
}

/** The kerbs either side of the road, which run the width of the frame and do not scroll. */
const kerbs = (): Layer =>
  boil((v) =>
    stack(
      ink(sketch([line([-20, KERB_Y], [W + 20, KERB_Y])], v, 50), { paint: INK_MID, width: LINE }),
      ink(sketch([line([-20, FRONT_Y], [W + 20, FRONT_Y])], v, 51), {
        paint: INK_MID,
        width: LINE,
      }),
    ),
  );

/** The street behind the courier, back to front. */
export function street(): Layer {
  return stack(
    clouds(),
    band({
      strokes: buildings(),
      tile: 1080,
      depth: 0.5,
      paint: INK_FAINT,
      width: LINE_FINE,
      seed: 10,
    }),
    band({
      strokes: pavement(),
      tile: 1080,
      depth: 1,
      paint: INK_SOFT,
      width: LINE,
      solid: true,
      seed: 20,
    }),
    kerbs(),
    band({ strokes: roadMarks(), tile: 864, depth: 1.2, paint: INK_FAINT, width: LINE, seed: 30 }),
  );
}

/** Grass along the front kerb, passing fastest, drawn in front of the courier. */
export const verges = (): Layer =>
  band({ strokes: verge(), tile: 1080, depth: 1.5, paint: INK_MID, width: LINE_FINE, seed: 60 });
