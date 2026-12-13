import { audioClip, composition, type Composition } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";
import { CLIP } from "./clip.js";
import { captions } from "./components/captions.js";
import { footage } from "./components/footage.js";
import { progressBar } from "./components/progress-bar.js";
import { stack } from "./lib/raster.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** The captioned clip, with the clip's own voice. */
export function createFilm(): Composition {
  return composition({
    assets,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Captions",
      description: "A talking-head clip with word-by-word captions and punch-in zooms.",
    },
    root: stack(footage(), captions(), progressBar()),
    audio: [
      audioClip({
        source: CLIP.source,
        start_seconds: 0,
        duration_seconds: FRAMES / FPS,
        range_start_seconds: CLIP.lead,
        fade_in_seconds: 0.05,
        fade_out_seconds: 0.15,
      }),
    ],
  });
}
