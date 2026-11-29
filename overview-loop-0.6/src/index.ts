import type { Demo } from "@lumen-demos/tooling";
import { createFilm } from "./film.js";

export default {
  id: "overview-loop-0.6",
  title: "Overview Loop",
  description:
    "Lumen as a machine in sixteen seconds: the camera tracks one piece of work down a pipeline of wired nodes, a pulse becoming a hexagon that is turned, repeated, painted and printed as frames that the encoder writes into the file the next pipeline starts from.",
  fonts: [],
  create: createFilm,
} satisfies Demo;
