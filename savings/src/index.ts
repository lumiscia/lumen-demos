import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "savings",
  title: "Savings",
  description:
    "A hand-drawn explainer of $5 a day saved for 10 years: a coin in a jar grows into a tree while the years count up, ending on the compounded total.",
  fonts: editFonts.filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
