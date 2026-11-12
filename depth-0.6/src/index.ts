import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "depth-0.6",
  title: "Depth",
  description:
    "Lumen 0.6's 3D scenes, torn up: blob tunnels, rippling lattices and kaleidoscopes cut to 150 BPM.",
  fonts,
  create: createFilm,
} satisfies Demo;
