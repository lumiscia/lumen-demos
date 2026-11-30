import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { FAMILIES } from "./theme.js";

export default {
  id: "order-update",
  title: "Order update",
  description:
    "A hand-drawn delivery notification rendered per order: a courier cycles down a boiling line-drawn street while the order's progress fills in.",
  fonts: editFonts.filter((font) => FAMILIES.includes(font.family)),
  create: createFilm,
} satisfies Demo;
