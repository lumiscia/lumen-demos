import { NUMBER, TALLY } from "../camera.js";
import { counter } from "../components/counter.js";
import { draw } from "../components/layers.js";
import { paper } from "../components/paper.js";
import { tag } from "../components/tag.js";
import { text } from "../components/text.js";
import { COPY } from "../data.js";
import { grouped } from "../lib/format.js";
import { blob, petal, pictureFrame } from "../lib/outlines.js";
import { seeded } from "../lib/random.js";
import { sheet } from "../lib/sheet.js";
import { along } from "../lib/spot.js";
import { at, BOLD, CLICK, COUNT, CUT, DISPLAY, HEAVY, ITALIC, MINT as P } from "../theme.js";
import type { Context, Shot } from "./shot.js";

const TILT = -6;
const LABEL = 86;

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
    ...COUNT,
    ease: CLICK,
  });
  const labelDrop = big.size.mul(DISPLAY.cap / 2).add(40 + LABEL * HEAVY.cap);

  const layers = [
    draw(
      lens,
      paper({
        lens,
        sheet: sheet(pictureFrame(300, 232, 28), { seed: 33 }),
        colour: P.second,
        at: [cx - 400, cy + 620],
        rotation: 14,
        arrive: at(3),
        sway: 7,
      }),
      paper({
        lens,
        sheet: sheet(blob(96, seeded(31)), { seed: 35, creases: 2 }),
        colour: P.deep,
        at: [cx - 430, cy - 380],
        arrive: at(3.5),
        sway: 8,
      }),
      paper({
        lens,
        sheet: sheet(petal(170, 84), { seed: 41, creases: 2, rough: 1.8 }),
        colour: P.ink,
        at: [cx + 400, cy + 660],
        rotation: 24,
        arrive: at(5),
        sway: 9,
      }),
    ),
    ...big.layers,
    text({
      lens,
      content: [
        { text: `${COPY.frames} `, face: HEAVY },
        { text: COPY.rendered, face: ITALIC },
      ],
      face: HEAVY,
      size: LABEL,
      colour: P.ink,
      at: along(NUMBER, [big.width.mul(-0.5), labelDrop], TILT),
      rotation: TILT,
      arrive: at(3.5),
    }),
    ...tag({
      lens,
      measure,
      content: [
        { text: `${grouped(recap.hours)} `, face: HEAVY },
        { text: COPY.hours, face: BOLD },
      ],
      face: HEAVY,
      paper: P.second,
      ink: P.ink,
      shadow: P.ink,
      at: [cx - 110, cy + 290],
      rotation: 5,
      arrive: at(4.5),
      seed: 37,
    }),
    ...tag({
      lens,
      measure,
      content: [
        { text: `${COPY.busiest} `, face: BOLD },
        { text: recap.busiest, face: ITALIC },
      ],
      face: BOLD,
      paper: P.ink,
      ink: P.second,
      shadow: P.ink,
      at: [cx + 130, cy + 460],
      rotation: -8,
      arrive: at(5.5),
      seed: 39,
    }),
  ];
  return { from: at(1.5), to: CUT, layers };
}
