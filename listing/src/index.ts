import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "listing",
  title: "Listing",
  description:
    "A real-estate listing video rendered from one listing row: four shots of the home, the address and price, and the agent's card.",
  fonts: [...fonts, ...editFonts].filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
