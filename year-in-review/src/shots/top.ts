import { paper } from "../components/paper.js";
import { type } from "../components/type.js";
import { short } from "../lib/format.js";
import { sheet } from "../lib/paper.js";
import { petal, rect, star } from "../lib/shapes.js";
import { COPY } from "../recap.js";
import { BOLD, CHERRY as P, DISPLAY, FRAMES, HEAVY, ITALIC } from "../theme.js";
import { at } from "../timing.js";
import { CUT, TOP } from "./camera.js";
import type { Context, Shot } from "./shot.js";

/** Small turns that keep the rows off a shared level. */
const TILTS = [-2.2, -1.6, -2.8, -1.9] as const;

const [CX, CY] = TOP;
const LEFT = CX - 440;
const RIGHT = CX + 450;
/** Where first place's plate sits, and the baseline of the first row after it. */
const PLATE = CY - 560;
const ROWS = CY - 20;
const ROW_GAP = 200;

/** The top five: first place on a plate of its own with a line about it, then a row a beat. */
export function top({ lens, recap }: Context): Shot {
  const [first, ...rest] = recap.top;
  const rows = rest.flatMap((project, i) => {
    const y = ROWS + i * ROW_GAP;
    const arrive = at(8.5 + i);
    const rotation = TILTS[i] ?? -2;
    return [
      ...paper({
        lens,
        sheet: sheet(rect(960, 150), { seed: 50 + i, creases: 2 }),
        colour: P.deep,
        at: [CX + 5, y - 34],
        rotation,
        arrive: arrive - 3,
      }),
      type({
        lens,
        content: String(i + 2),
        face: DISPLAY,
        size: 136,
        width: 120,
        align: "right",
        colour: P.second,
        at: [LEFT + 120, y],
        pivot: [120, 136 * DISPLAY.baseline],
        rotation,
        arrive,
      }),
      type({
        lens,
        content: project.title,
        face: HEAVY,
        size: 94,
        width: 540,
        fit: true,
        colour: P.ink,
        at: [LEFT + 165, y],
        rotation,
        arrive: arrive + 2,
      }),
      type({
        lens,
        content: short(project.frames),
        face: HEAVY,
        size: 64,
        width: 240,
        align: "right",
        colour: P.ink,
        at: [RIGHT, y],
        pivot: [240, 64 * HEAVY.baseline],
        rotation,
        arrive: arrive + 4,
      }),
    ];
  });
  const layers = [
    ...paper({
      lens,
      sheet: sheet(petal(220, 104), { seed: 61, creases: 2, rough: 1.8 }),
      colour: P.ink,
      at: [RIGHT - 40, CY - 820],
      rotation: 40,
      arrive: CUT + 8,
      sway: 10,
    }),
    type({
      lens,
      content: COPY.top,
      face: ITALIC,
      size: 84,
      colour: P.ink,
      at: [LEFT + 10, CY - 790],
      rotation: -3,
      arrive: CUT + 4,
    }),
    ...paper({
      lens,
      sheet: sheet(rect(980, 310), { seed: 63 }),
      colour: P.second,
      at: [CX + 5, PLATE],
      rotation: -2.5,
      arrive: CUT + 8,
      shadow: P.deep,
    }),
    ...paper({
      lens,
      sheet: sheet(star(12, 132, 108), { seed: 65, creases: 3, rough: 1.6 }),
      colour: P.accent,
      at: [LEFT + 120, PLATE - 10],
      rotation: 8,
      arrive: at(7.25),
    }),
    type({
      lens,
      content: "1",
      face: DISPLAY,
      size: 230,
      width: 240,
      align: "center",
      colour: P.second,
      at: [LEFT + 120, PLATE - 10],
      pivot: [120, 230 * (DISPLAY.baseline - DISPLAY.cap / 2)],
      rotation: -4,
      arrive: at(7.5),
    }),
    type({
      lens,
      content: first.title,
      face: HEAVY,
      size: 136,
      width: 600,
      fit: true,
      colour: P.accent,
      at: [LEFT + 270, PLATE + 32],
      rotation: -2.5,
      arrive: at(7.5),
    }),
    type({
      lens,
      content: `${short(first.frames)} frames`,
      face: BOLD,
      size: 50,
      colour: P.ink,
      at: [LEFT + 274, PLATE + 108],
      rotation: -2.5,
      arrive: at(7.75),
    }),
    type({
      lens,
      content: recap.note,
      face: ITALIC,
      size: 68,
      width: 900,
      colour: P.ink,
      at: [LEFT + 20, PLATE + 260],
      rotation: -2,
      arrive: at(8),
    }),
    ...rows,
    ...paper({
      lens,
      sheet: sheet(star(5, 64, 28), { seed: 67, creases: 2, rough: 1.4 }),
      colour: P.second,
      at: [RIGHT - 70, CY + 760],
      rotation: -14,
      arrive: at(11.5),
      sway: 11,
    }),
  ];
  return { from: CUT, to: FRAMES, layers };
}
