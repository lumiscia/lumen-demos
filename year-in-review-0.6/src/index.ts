import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "year-in-review-0.6",
  title: "Year in review",
  description:
    "A year-in-review recap card laid out from one typed row of data: a flowing ground, creased paper cut-outs and a count-up, measured by the engine.",
  fonts: editFonts.filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
