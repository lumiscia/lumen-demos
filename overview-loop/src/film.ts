import { composition, type Composition } from "@lumiscia/lumen-shared";

import { lens } from "./components/lens.js";
import { pipeline } from "./components/pipeline.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** The tracking shot down the pipeline, through a slight lens. */
export function createFilm(): Composition {
  return composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Overview loop",
      description:
        "A tracking shot down a pipeline of nodes that draws, turns, repeats, paints, renders and encodes.",
    },
    root: lens(pipeline()),
  });
}
