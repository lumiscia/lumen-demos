import { editFonts, fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "product-ad",
  title: "Product ad",
  description:
    "One UGC ad template rendered three times from data: the same clip with its own hook, offer, price and accent.",
  fonts: [...fonts, ...editFonts].filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
