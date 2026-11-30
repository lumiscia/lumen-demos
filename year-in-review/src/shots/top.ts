import { TOP } from "../camera.js";
import { draw } from "../components/layers.js";
import { paper } from "../components/paper.js";
import { text } from "../components/text.js";
import type { Project } from "../data.js";
import { COPY } from "../data.js";
import { short } from "../lib/format.js";
import { petal, rectangle, star } from "../lib/outlines.js";
import { sheet } from "../lib/sheet.js";
import { at, BOLD, CHERRY as P, CUT, DISPLAY, FRAMES, HEAVY, ITALIC } from "../theme.js";
import type { Context, Shot } from "./shot.js";

const [CX, CY] = TOP;
const LEFT = CX - 440;
const RIGHT = CX + 450;
/** Where first place's plate sits, and the baseline of the first row after it. */
const PLATE = CY - 560;
const ROWS = CY - 20;
const ROW_GAP = 200;
/** Small turns that keep the rows off a shared level. */
const TILTS = [-2.2, -1.6, -2.8, -1.9] as const;

interface Row {
  readonly project: Project;
  readonly place: number;
  readonly y: number;
  readonly rotation: number;
  readonly arrive: number;
}

/** Places two to five, one a beat after the other. */
function rows(projects: readonly Project[]): Row[] {
  return projects.map((project, i) => ({
    project,
    place: i + 2,
    y: ROWS + i * ROW_GAP,
    rotation: TILTS[i] ?? -2,
    arrive: at(8.5 + i),
  }));
}

/** The top five: first place on a plate of its own with a line about it, then a row a beat. */
export function top({ lens, recap }: Context): Shot {
  const [first, ...rest] = recap.top;
  const runners = rows(rest);

  const papers = draw(
    lens,
    paper({
      lens,
      sheet: sheet(petal(220, 104), { seed: 61, creases: 2, rough: 1.8 }),
      colour: P.ink,
      at: [RIGHT - 40, CY - 820],
      rotation: 40,
      arrive: CUT + 8,
      sway: 10,
    }),
    paper({
      lens,
      sheet: sheet(rectangle(980, 310), { seed: 63 }),
      colour: P.second,
      at: [CX + 5, PLATE],
      rotation: -2.5,
      arrive: CUT + 8,
      shadow: P.deep,
    }),
    paper({
      lens,
      sheet: sheet(star(12, 132, 108), { seed: 65, creases: 3, rough: 1.6 }),
      colour: P.accent,
      at: [LEFT + 120, PLATE - 10],
      rotation: 8,
      arrive: at(7.25),
    }),
    ...runners.map((row, i) =>
      paper({
        lens,
        sheet: sheet(rectangle(960, 150), { seed: 50 + i, creases: 2 }),
        colour: P.deep,
        at: [CX + 5, row.y - 34],
        rotation: row.rotation,
        arrive: row.arrive - 3,
      }),
    ),
    paper({
      lens,
      sheet: sheet(star(5, 64, 28), { seed: 67, creases: 2, rough: 1.4 }),
      colour: P.second,
      at: [RIGHT - 70, CY + 760],
      rotation: -14,
      arrive: at(11.5),
      sway: 11,
    }),
  );

  const winner = [
    text({
      lens,
      content: COPY.top,
      face: ITALIC,
      size: 84,
      colour: P.ink,
      at: [LEFT + 10, CY - 790],
      rotation: -3,
      arrive: CUT + 4,
    }),
    text({
      lens,
      content: "1",
      face: DISPLAY,
      size: 230,
      align: "center",
      middle: true,
      colour: P.second,
      at: [LEFT + 120, PLATE - 10],
      rotation: -4,
      arrive: at(7.5),
    }),
    text({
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
    text({
      lens,
      content: `${short(first.frames)} ${COPY.frames}`,
      face: BOLD,
      size: 50,
      colour: P.ink,
      at: [LEFT + 274, PLATE + 108],
      rotation: -2.5,
      arrive: at(7.75),
    }),
    text({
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
  ];

  const runnerText = runners.flatMap(({ project, place, y, rotation, arrive }) => [
    text({
      lens,
      content: String(place),
      face: DISPLAY,
      size: 136,
      align: "right",
      colour: P.second,
      at: [LEFT + 120, y],
      rotation,
      arrive,
    }),
    text({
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
    text({
      lens,
      content: short(project.frames),
      face: HEAVY,
      size: 64,
      align: "right",
      colour: P.ink,
      at: [RIGHT, y],
      rotation,
      arrive: arrive + 4,
    }),
  ]);

  return { from: CUT, to: FRAMES, layers: [papers, ...winner, ...runnerText] };
}
