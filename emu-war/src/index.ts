import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "emu-war",
  title: "The Great Emu War",
  description:
    "A 9:16 faceless history short: cartoon stick-figure soldiers and emus over sunlit wheat-field footage, with word-by-word captions.",
  fonts: editFonts.filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
