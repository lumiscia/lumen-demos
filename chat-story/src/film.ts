import { composition, nodes as n, type Composition } from "@lumiscia/lumen-shared";
import { bubbles } from "./components/bubbles.js";
import { words } from "./components/words.js";
import { STORY } from "./story.js";
import { FPS, FRAMES, fonts, GROUND, H, W } from "./theme.js";
import { layoutThread } from "./thread.js";

/** The thread floating over a flat ground: its bubbles, with the words set over them. */
export function createFilm(): Composition {
  const thread = layoutThread(STORY);
  const ground = n.background({ paint: GROUND });
  return composition({
    assets: fonts,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Chat story",
      description: "A chat about making a tiny looping video, scrolling forever.",
    },
    root: n.multimerge({ layers: [bubbles(ground, thread), words(thread)] }),
  });
}
