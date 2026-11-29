import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "diorama-0.6",
  title: "Diorama",
  description:
    "Lumen's 3D as pixel art: a low-poly floating island with a tower and three falls, turning a third of a turn while the sky goes from day to dusk to night to dawn.",
  fonts: [],
  create: createFilm,
} satisfies Demo;
