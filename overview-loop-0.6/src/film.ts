import { Composition } from "@lumiscia/lumen-shared";
import { finish } from "./components/finish.js";
import { pipeline } from "./components/pipeline.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Overview Loop",
      description:
        "A tracking shot down a pipeline of nodes that draws, turns, repeats, paints, renders and encodes.",
    },
  }).addOutput(finish(pipeline()));
}
