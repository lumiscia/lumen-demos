import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";

import { createFilm } from "./film.js";
import { DISPLAY, SANS } from "./theme.js";

export default {
  id: "text-story-0.6",
  title: "Text story",
  description:
    "A texting story laid out from a typed array of messages, its bubbles measured by the engine, eased off the phone into a card over a halftone ground.",
  fonts: editFonts.filter((font) => font.family === SANS || font.family === DISPLAY),
  create: createFilm,
} satisfies Demo;
