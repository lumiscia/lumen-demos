import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "launch-film",
  title: "Lumen 0.5.0 launch film",
  description:
    "A launch film in cut paper: two bursts of motion studies, a marble run that lights every lamp it passes, a quickening recap and the 0.5.0 title.",
  fonts,
  create: createFilm,
} satisfies Demo;
