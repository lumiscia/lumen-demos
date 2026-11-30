import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "turntable",
  title: "Turntable",
  description:
    "A product turntable rendered from one catalogue row: a glTF model turning in a studio, with its name and price beside it.",
  fonts: [...fonts, ...editFonts].filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
