import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "captions",
  title: "Captions",
  description:
    "A talking-head clip captioned the way AI caption apps do it: word-by-word pills, pops and punch-in zooms.",
  fonts: editFonts.filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
