import { editFonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";
import { DISPLAY, SERIF } from "./theme.js";

export default {
  id: "velocity-0.6",
  title: "Velocity",
  description: "Skate and crocus footage speed-ramped through picture frames on a 150 BPM grid.",
  fonts: editFonts.filter((font) => font.family === SERIF || font.family === DISPLAY),
  create: createFilm,
} satisfies Demo;
