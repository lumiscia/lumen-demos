import type { DemoDefinition } from "../../shared/demo.js";
import { createFilm } from "./film.js";
import { timing } from "./timing.js";

export default {
  id: "kinetic",
  title: "Round we go",
  description:
    "A word becomes a wave. Ejected panels, unfolding color and typography in three movements.",
  durationSeconds: timing.durationSeconds,
  fps: timing.fps,
  width: 1920,
  height: 1080,
  posterFrame: timing.poster,
  create: createFilm,
} satisfies DemoDefinition;
