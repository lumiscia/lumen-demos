import { Composition, nodes as n } from "@lumiscia/lumen-shared";
import { bubbles } from "./components/bubbles.js";
import { thread } from "./components/thread.js";
import { STORY } from "./story.js";
import { FPS, FRAMES, GROUND, H, W } from "./theme.js";

/** The thread floating over a flat ground: bubbles drawn into it, then the words and the clip. */
export function createFilm(): Composition {
  const chat = thread(STORY);
  const ground = n.background({ width: W, height: H, paint: GROUND });
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Chat story",
      description: "A chat about making a little looping video, scrolling forever.",
    },
  }).addOutput(n.raster_multimerge({ layers: [bubbles(ground, chat.bubbles), ...chat.layers] }));
}
