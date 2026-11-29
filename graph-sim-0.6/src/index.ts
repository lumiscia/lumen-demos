import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "graph-sim-0.6",
  title: "Graph Sim",
  description:
    "A chain of Fourier circles draws a flower that grows from three petals to six through the day, while its height scrolls out along a plot beside it, in a seamless eight-second loop.",
  fonts: [],
  create: createFilm,
} satisfies Demo;
