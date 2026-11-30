import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "reframe",
  title: "Reframe",
  description:
    "One generated clip cut into reels, feed and YouTube formats, each with its own crop, grade and overlays.",
  fonts: [...fonts, ...editFonts].filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
