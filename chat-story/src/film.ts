import { Composition, nodes as n } from "@lumiscia/lumen-sdk";
import { bubbles } from "./components/bubbles.js";
import { words } from "./components/words.js";
import { STORY } from "./story.js";
import { FPS, FRAMES, GROUND, H, W } from "./theme.js";
import { layoutThread } from "./thread.js";

/** The thread floating over a flat ground: its bubbles, with the words set over them. */
export function createFilm(): Composition {
  const thread = layoutThread(STORY);
  const ground = n.background({ paint: GROUND });
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Chat story",
      description: "A chat about making a tiny looping video, scrolling forever.",
    },
  }).addOutput(n.raster_multimerge({ layers: [bubbles(ground, thread), words(thread)] }));
}
