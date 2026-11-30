import { Composition } from "@lumiscia/lumen-sdk";

import { graph } from "./components/graph.js";
import { lens } from "./components/lens.js";
import { H, W } from "./theme.js";
import { DAY, FPS } from "./timing.js";

/** One day of the flower and its plot, through a slight lens. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: DAY },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Graph sim",
      description:
        "A chain of Fourier circles draws a flower that grows from three petals to six through the day, while its height scrolls out along a plot beside it.",
    },
  }).addOutput(lens(graph()));
}
