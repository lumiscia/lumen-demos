import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "record-heat",
  title: "Record heat",
  description:
    "A newsroom data graphic rendered from NASA's GISTEMP dataset: 146 years of global temperature drawn on to the record year.",
  fonts: [...fonts, ...editFonts].filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
