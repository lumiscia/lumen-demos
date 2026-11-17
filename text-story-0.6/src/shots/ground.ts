import { cubicBezier, frame, key, keyframes, nodes as n, time, vec2 } from "@lumiscia/lumen-shared";

import type { Layer } from "../components/bubble.js";
import { halftone } from "../components/halftone.js";
import { sprig, type Sprig } from "../components/sprigs.js";
import { words } from "../components/words.js";
import { WORDS } from "../story.js";
import { BEAT, CHERRY, EMERALD, ULTRAMARINE } from "../theme.js";
import { at, ramp } from "../timing.js";

const PALETTES = [ULTRAMARINE, EMERALD, CHERRY] as const;

/** Each change of palette: the beat its front crosses the ground on, and the point it spreads from. */
const CHANGES = [
  { beat: 6, from: [540, 980] },
  { beat: 9.5, from: [470, 1060] },
] as const;

/** Frames a new palette takes to spread from under the card to past the frame's corners. */
const SPREAD = 52;
const SPREADING = cubicBezier([0.42, 0], [0.38, 1]);

const SPRIGS: readonly Sprig[] = [
  {
    stem: [
      [-60, 1990],
      [80, 1800],
      [40, 1650],
      [250, 1530],
    ],
    leaves: [
      [0.38, 190, 1],
      [0.64, 215, -1],
      [0.93, 170, 1],
    ],
    from: at(2.5),
  },
  {
    stem: [
      [1140, -60],
      [980, 120],
      [1060, 260],
      [860, 420],
    ],
    leaves: [
      [0.3, 180, -1],
      [0.62, 205, 1],
      [0.94, 160, -1],
    ],
    from: at(3.5),
  },
  {
    stem: [
      [1150, 1380],
      [1010, 1320],
      [1070, 1130],
      [930, 1050],
    ],
    leaves: [
      [0.45, 170, 1],
      [0.86, 150, -1],
    ],
    from: at(6),
  },
  {
    stem: [
      [-60, 1290],
      [70, 1210],
      [10, 1050],
      [140, 950],
    ],
    leaves: [
      [0.52, 160, -1],
      [0.92, 140, 1],
    ],
    from: at(7.5),
  },
];

/** The ground the card floats over, changing palette and word on the beats of `CHANGES`. */
export function ground(): Layer {
  const ends = CHANGES.map((change) => at(change.beat) + SPREAD / 2);
  const stage = CHANGES.map((change) => ramp(at(change.beat), SPREAD, SPREADING)).reduce(
    (sum, step) => sum.add(step),
  );
  const centre = keyframes(
    frame,
    "hold",
    key(-1, vec2(CHANGES[0].from[0], CHANGES[0].from[1])),
    ...CHANGES.slice(1).map((change, i) => key(ends[i] ?? 0, vec2(change.from[0], change.from[1]))),
  );
  const { word, next } = words(WORDS, ends);
  return halftone(
    PALETTES,
    { word, next, art: n.raster_multimerge({ layers: SPRIGS.flatMap(sprig) }) },
    {
      stage,
      centre,
      cell: 22,
      angle: (11 * Math.PI) / 180,
      drift: vec2(time.mul(16), time.mul(-10)),
      beat: frame.div(BEAT),
      seed: frame,
    },
  );
}
