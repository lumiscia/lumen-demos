import { Composition } from "@lumiscia/lumen-sdk";

import { lens } from "./components/lens.js";
import { pipeline } from "./components/pipeline.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** The tracking shot down the pipeline, through a slight lens. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Overview loop",
      description:
        "A tracking shot down a pipeline of nodes that draws, turns, repeats, paints, renders and encodes.",
    },
  }).addOutput(lens(pipeline()));
}
