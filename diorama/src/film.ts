import { composition, nodes as n, type Composition } from "@lumiscia/lumen-shared";

import { pixelArt } from "./components/pixel-art.js";
import { models } from "./island/models.js";
import { diorama } from "./scenes/diorama.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** The diorama painted small as pixel art, then blown up to the frame, a pixel to a square of pixels. */
export function createFilm(): Composition<typeof models> {
  return composition({
    assets: models,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Diorama",
      description: "A low-poly floating island in pixel art, turning through a day.",
    },
    root: n.resize({ source: pixelArt(diorama()), width: W, height: H, sampling: "nearest" }),
  });
}
