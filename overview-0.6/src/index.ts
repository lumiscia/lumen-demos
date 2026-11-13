import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "overview-0.6",
  title: "A video is a file",
  description:
    "What Lumen is, cut to the sixteenth notes of a 170 BPM track and printed in its own JSON.",
  fonts,
  create: createFilm,
} satisfies Demo;
