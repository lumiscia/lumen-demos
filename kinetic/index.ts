import type { DemoDefinition } from "../src/shared/demo.js";
import { createFilm } from "./film.js";
import { timing } from "./timing.js";

export default {
  id: "kinetic",
  title: "Round we go",
  description:
    "One full stop splashes into a line, rides a wave, swallows a sentence and goes round.",
  durationSeconds: timing.durationSeconds,
  fps: timing.fps,
  width: 1920,
  height: 1080,
  posterFrame: timing.poster,
  create: createFilm,
} satisfies DemoDefinition;
