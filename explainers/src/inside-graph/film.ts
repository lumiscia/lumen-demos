import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop, compose } from "../lib/draw.js";
import { palette, typefaces } from "../theme.js";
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
import { fps, seconds } from "./timing.js";

/** Inside the graph: one square through Lumen, from graph nodes to an FFmpeg encode. */
export const insideGraph = defineComposition({
  name: "inside-the-graph",
  assets: typefaces,
  timeline: { fps, duration_seconds: seconds },
  // Paint order: each scene draws over the one it grew out of.
  root: compose([
    // The dotted paper never changes, so it is its own pass and is drawn once.
    n.render_2d({
      drawing: n.merge_2d({ drawings: [backdrop(palette.paper), dotGrid(palette.ink, 0.16)] }),
    }),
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
  ]),
});
