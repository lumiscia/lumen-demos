import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";
import { MONO, NAME, NUMERAL } from "./theme.js";

export default {
  id: "chart-story-0.6",
  title: "Chart story",
  description:
    "A benchmark of three video tools charted from a typed table: creased paper bars slide out and count up, the camera runs along the leader as the palette turns, and the crop closes on its number.",
  fonts: [
    ...fonts.filter((font) => font.family === MONO),
    ...editFonts.filter((font) => font.family === NUMERAL || font.family === NAME),
  ],
  create: createFilm,
} satisfies Demo;
