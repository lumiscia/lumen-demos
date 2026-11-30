import { YEAR } from "../camera.js";
import { draw } from "../components/layers.js";
import { paper } from "../components/paper.js";
import { text } from "../components/text.js";
import { COPY } from "../data.js";
import { lift } from "../lib/motion.js";
import { filmStrip, petal, pictureFrame, rectangle, star } from "../lib/outlines.js";
import { sheet } from "../lib/sheet.js";
import { at, CUT, DISPLAY, HEAVY, ITALIC, MINT, ULTRAMARINE as P } from "../theme.js";
import type { Context, Shot } from "./shot.js";

/** How wide the year is set, inside its frame. */
const YEAR_WIDTH = 640;
const HANDLE = 92;

/** The year and the name over the ground, in a pair of paper frames, with a film strip that leads down to the tally. */
export function year({ lens, measure, recap }: Context): Shot {
  const [cx, cy] = YEAR;
  const digits = String(recap.year);
  const size = lift(YEAR_WIDTH * 100).div(measure({ content: digits, face: DISPLAY, size: 100 }));
  const handleWidth = measure({ content: recap.handle, face: HEAVY, size: HANDLE });
  const handleAt = [cx + 25, cy + 430] as const;
  const strip = { width: 400, height: 138 } as const;

  const papers = draw(
    lens,
    paper({
      lens,
      sheet: sheet(filmStrip(1600, 172, 44), { seed: 21, creases: 3, rough: 2 }),
      colour: { from: P.deep, to: MINT.ink, start: at(1.5), frames: 48 },
      at: [575, cy + 720],
      rotation: 19,
      sway: 4,
    }),
    paper({
      lens,
      sheet: sheet(pictureFrame(900, 640, 38), { seed: 3 }),
      colour: P.deep,
      at: [cx + 22, cy - 34],
      rotation: 5,
      arrive: 2,
      sway: 1,
    }),
    paper({
      lens,
      sheet: sheet(pictureFrame(850, 600, 46), { seed: 5 }),
      colour: P.ink,
      at: [cx - 10, cy - 56],
      rotation: -5,
      arrive: 6,
      shadow: P.deep,
      sway: 2,
    }),
    paper({
      lens,
      sheet: sheet(star(4, 74, 20), { seed: 9, creases: 2, rough: 1.6 }),
      colour: P.second,
      at: [cx - 410, cy - 590],
      rotation: 12,
      arrive: at(0.75),
      sway: 3,
    }),
    paper({
      lens,
      sheet: sheet(petal(190, 92), { seed: 13, creases: 2, rough: 1.8 }),
      colour: P.ink,
      at: [cx + 430, cy + 330],
      rotation: 28,
      arrive: at(1),
      sway: 5,
    }),
    paper({
      lens,
      sheet: sheet(rectangle(strip.width, strip.height), { seed: 7, creases: 2 }),
      colour: P.second,
      at: handleAt,
      rotation: 4,
      scale: [handleWidth.add(92).div(strip.width), 1],
      arrive: at(1.25),
      shadow: P.deep,
      sway: 6,
    }),
  );

  const layers = [
    papers,
    text({
      lens,
      content: COPY.title,
      face: ITALIC,
      size: 78,
      align: "center",
      colour: P.ink,
      at: [cx - 20, cy - 450],
      rotation: -4,
      arrive: at(0.25),
    }),
    text({
      lens,
      content: digits,
      face: DISPLAY,
      size,
      align: "center",
      middle: true,
      colour: P.accent,
      at: [cx - 8, cy - 55],
      rotation: -3,
      arrive: at(0.75),
      stagger: 3,
      sharp: true,
    }),
    text({
      lens,
      content: recap.handle,
      face: HEAVY,
      size: HANDLE,
      align: "center",
      middle: true,
      colour: P.deep,
      at: handleAt,
      rotation: 4,
      arrive: at(1.5),
    }),
  ];
  return { from: 0, to: CUT, layers };
}
