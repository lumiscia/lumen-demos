import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "bar-chart-0.6",
  title: "Bar Chart",
  description:
    "Seven bars in seven colours re-rank on every beat: climbers lift over the others on a hard shadow, fallers sink under, and the sky wipes from noon to dusk, night and dawn in a seamless eight-second loop.",
  fonts: [],
  create: createFilm,
} satisfies Demo;
