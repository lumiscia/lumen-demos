import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "kinetic",
  title: "Round we go",
  description:
    "One full stop splashes into a line, rides a wave, swallows a sentence and goes round.",
  fonts,
  create: createFilm,
} satisfies Demo;
