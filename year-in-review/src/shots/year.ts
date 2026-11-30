import { paper } from "../components/paper.js";
import { type } from "../components/type.js";
import { sheet } from "../lib/paper.js";
import { film, frame, petal, rect, star } from "../lib/shapes.js";
import { COPY } from "../recap.js";
import { DISPLAY, HEAVY, ITALIC, MINT, ULTRAMARINE as P } from "../theme.js";
import { at, constant } from "../timing.js";
import { CUT, YEAR } from "./camera.js";
import type { Context, Shot } from "./shot.js";

/** How wide the year is set, inside its frame. */
const YEAR_WIDTH = 640;

/** The year and the name over the ground, in a pair of paper frames, with a film strip that leads down to the tally. */
export function year({ lens, measure, recap }: Context): Shot {
  const [cx, cy] = YEAR;
  const digits = String(recap.year);
  const unit = measure({ content: digits, face: DISPLAY, size: 100 });
  const size = constant(YEAR_WIDTH * 100).div(unit.width);
  const handle = measure({ content: recap.handle, face: HEAVY, size: 92 });
  const strip = { width: 400, height: 138 } as const;

  const layers = [
    ...paper({
      lens,
      sheet: sheet(film(1600, 172, 44), { seed: 21, creases: 3, rough: 2 }),
      colour: { from: P.deep, to: MINT.ink, start: at(1.5), frames: 48 },
      at: [575, cy + 720],
      rotation: 19,
      sway: 4,
    }),
    ...paper({
      lens,
      sheet: sheet(frame(900, 640, 38), { seed: 3 }),
      colour: P.deep,
      at: [cx + 22, cy - 34],
      rotation: 5,
      arrive: 2,
      sway: 1,
    }),
    ...paper({
      lens,
      sheet: sheet(frame(850, 600, 46), { seed: 5 }),
      colour: P.ink,
      at: [cx - 10, cy - 56],
      rotation: -5,
      arrive: 6,
      shadow: P.deep,
      sway: 2,
    }),
    ...paper({
      lens,
      sheet: sheet(star(4, 74, 20), { seed: 9, creases: 2, rough: 1.6 }),
      colour: P.second,
      at: [cx - 410, cy - 590],
      rotation: 12,
      arrive: at(0.75),
      sway: 3,
    }),
    ...paper({
      lens,
      sheet: sheet(petal(190, 92), { seed: 13, creases: 2, rough: 1.8 }),
      colour: P.ink,
      at: [cx + 430, cy + 330],
      rotation: 28,
      arrive: at(1),
      sway: 5,
    }),
    type({
      lens,
      content: COPY.title,
      face: ITALIC,
      size: 78,
      width: 900,
      align: "center",
      colour: P.ink,
      at: [cx - 20, cy - 450],
      pivot: [450, 78 * ITALIC.baseline],
      rotation: -4,
      arrive: at(0.25),
    }),
    type({
      lens,
      content: digits,
      face: DISPLAY,
      size,
      colour: P.accent,
      at: [cx - 8, cy - 55],
      pivot: [YEAR_WIDTH / 2, size.mul(DISPLAY.baseline - DISPLAY.cap / 2)],
      rotation: -3,
      arrive: at(0.75),
      stagger: 3,
      sharp: true,
    }),
    ...paper({
      lens,
      sheet: sheet(rect(strip.width, strip.height), { seed: 7, creases: 2 }),
      colour: P.second,
      at: [cx + 25, cy + 430],
      rotation: 4,
      scale: [handle.width.add(92).div(strip.width), 1],
      arrive: at(1.25),
      shadow: P.deep,
      sway: 6,
    }),
    type({
      lens,
      content: recap.handle,
      face: HEAVY,
      size: 92,
      colour: P.deep,
      at: [cx + 25, cy + 430],
      pivot: [handle.width.mul(0.5), 92 * (HEAVY.baseline - HEAVY.cap / 2)],
      rotation: 4,
      arrive: at(1.5),
    }),
  ];
  return { from: 0, to: CUT, layers };
}
