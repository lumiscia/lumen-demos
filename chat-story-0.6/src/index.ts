import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";
import { FONT } from "./theme.js";

export default {
  id: "chat-story-0.6",
  title: "Chat Story",
  description:
    "A chat about making a tiny looping video: pixel-art bubbles pop in and scroll up forever over a flat blue ground, and the reply is the clip itself, a star turning over rolling hills.",
  fonts: editFonts.filter((font) => font.family === FONT),
  create: createFilm,
} satisfies Demo;
