import { counter } from "../components/counter.js";
import { paper } from "../components/paper.js";
import { type, type Span } from "../components/type.js";
import { grouped } from "../lib/format.js";
import { along } from "../lib/num.js";
import { sheet } from "../lib/paper.js";
import { blob, frame, petal, rect } from "../lib/shapes.js";
import { seeded } from "../lib/random.js";
import { COPY } from "../recap.js";
import { BOLD, DISPLAY, HEAVY, ITALIC, MINT as P, type Face, type Hex } from "../theme.js";
import { at, CLICK } from "../timing.js";
import { COUNT, CUT, NUMBER, TALLY } from "./camera.js";
import type { Context, Shot } from "./shot.js";
import type { Measure } from "../components/measure.js";
import type { Lens } from "../components/lens.js";
import type { Point } from "../lib/geometry.js";

const TILT = -6;
const LABEL = 86;
const TAG = 62;

interface Tag {
  readonly content: readonly Span[];
  readonly paper: Hex;
  readonly ink: Hex;
  readonly at: Point;
  readonly rotation: number;
  readonly arrive: number;
  readonly seed: number;
}

/** A line of text on a paper tag cut to fit it. */
function tag(lens: Lens, measure: Measure, face: Face, t: Tag) {
  const size = measure({ content: t.content, face, size: TAG });
  const base = { width: 400, height: 112 } as const;
  return [
    ...paper({
      lens,
      sheet: sheet(rect(base.width, base.height), { seed: t.seed, creases: 2 }),
      colour: t.paper,
      at: t.at,
      rotation: t.rotation,
      scale: [size.width.add(80).div(base.width), 1],
      arrive: t.arrive - 4,
      shadow: P.ink,
    }),
    type({
      lens,
      content: t.content,
      face,
      size: TAG,
      colour: t.ink,
      at: t.at,
      pivot: [size.width.mul(0.5), TAG * (face.baseline - face.cap / 2)],
      rotation: t.rotation,
      arrive: t.arrive,
    }),
  ];
}

/** The big number counting up as the camera lands on it, then its label and two more facts on tags. */
export function tally({ lens, measure, recap }: Context): Shot {
  const [cx, cy] = TALLY;
  const big = counter({
    lens,
    value: recap.frames,
    colour: P.accent,
    at: NUMBER,
    rotation: TILT,
    width: 940,
    largest: 360,
    from: COUNT.from,
    frames: COUNT.frames,
    ease: CLICK,
  });
  const half = big.size.mul(DISPLAY.cap / 2);
  const next = seeded(31);
  const layers = [
    ...paper({
      lens,
      sheet: sheet(frame(300, 232, 28), { seed: 33 }),
      colour: P.second,
      at: [cx - 400, cy + 620],
      rotation: 14,
      arrive: at(3),
      sway: 7,
    }),
    ...paper({
      lens,
      sheet: sheet(blob(96, next), { seed: 35, creases: 2 }),
      colour: P.deep,
      at: [cx - 430, cy - 380],
      arrive: at(3.5),
      sway: 8,
    }),
    ...big.layers,
    type({
      lens,
      content: [
        { text: `${COPY.frames[0]} `, face: HEAVY },
        { text: COPY.frames[1], face: ITALIC },
      ],
      face: HEAVY,
      size: LABEL,
      colour: P.ink,
      at: along(NUMBER, [big.width.mul(-0.5), half.add(40 + LABEL * HEAVY.cap)], TILT),
      rotation: TILT,
      arrive: at(3.5),
    }),
    ...tag(lens, measure, HEAVY, {
      content: [
        { text: `${grouped(recap.hours)} `, face: HEAVY },
        { text: COPY.hours, face: BOLD },
      ],
      paper: P.second,
      ink: P.ink,
      at: [cx - 110, cy + 290],
      rotation: 5,
      arrive: at(4.5),
      seed: 37,
    }),
    ...tag(lens, measure, BOLD, {
      content: [
        { text: `${COPY.busiest} `, face: BOLD },
        { text: recap.busiest, face: ITALIC },
      ],
      paper: P.ink,
      ink: P.second,
      at: [cx + 130, cy + 460],
      rotation: -8,
      arrive: at(5.5),
      seed: 39,
    }),
    ...paper({
      lens,
      sheet: sheet(petal(170, 84), { seed: 41, creases: 2, rough: 1.8 }),
      colour: P.ink,
      at: [cx + 400, cy + 660],
      rotation: 24,
      arrive: at(5),
      sway: 9,
    }),
  ];
  return { from: at(1.5), to: CUT, layers };
}
