import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { corner, film } from "./shots/camera.js";
import { ground } from "./shots/ground.js";
import { screen } from "./shots/screen.js";
import { STORY } from "./story.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  const shown = screen(STORY, corner);
  const card = film(shown.layer, shown.settled(STORY.messages.length - 1));
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Text story",
      description: "A texting story laid out from its messages, filmed off a phone screen.",
    },
  }).addOutput(n.raster_multimerge({ layers: [ground(), card] }));
}
