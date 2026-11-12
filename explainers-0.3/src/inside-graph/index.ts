import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop } from "../components/primitives.js";
import { palette } from "../theme.js";
import { dotGrid } from "./components/backdrop.js";
import { assemble } from "./scenes/assemble.js";
import { cards } from "./scenes/cards.js";
import { encoder, slices } from "./scenes/encode.js";
import { fileCard, playback } from "./scenes/finale.js";
import { frames } from "./scenes/frames.js";
import { gpu } from "./scenes/gpu.js";
import { graph } from "./scenes/graph.js";
import { plan } from "./scenes/plan.js";
import { readback } from "./scenes/readback.js";
import { DURATION, FPS } from "./timing.js";

/** Inside the graph: one square through Lumen, from graph nodes to an FFmpeg encode. */
export const insideGraph = defineComposition({
  name: "inside-the-graph",
  duration: DURATION * FPS,
  // Paint order: each scene draws over the one it grew out of.
  build: () =>
    n.raster_multimerge({
      layers: [
        backdrop(),
        dotGrid(palette.ink, 0.16),
        ...graph(),
        ...cards(),
        ...assemble(),
        ...plan(),
        ...gpu(),
        ...readback(),
        ...frames(),
        ...fileCard(),
        ...slices(),
        ...encoder(),
        ...playback(),
      ],
    }),
});
