import { Composition } from "@lumiscia/lumen-sdk";

import { CLIP, CLIP_OFFSET } from "./clip.js";
import { captions } from "./components/captions.js";
import { footage } from "./components/footage.js";
import { progressBar } from "./components/progress-bar.js";
import { stack } from "./lib/raster.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** The captioned clip, with the clip's own voice. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Captions",
      description: "A talking-head clip with word-by-word captions and punch-in zooms.",
    },
  })
    .addAudio({
      source: CLIP.source,
      startSeconds: 0,
      durationSeconds: FRAMES / FPS,
      offsetSeconds: CLIP_OFFSET,
      fadeInSeconds: 0.05,
      fadeOutSeconds: 0.15,
    })
    .addOutput(stack(footage(), captions(), progressBar()));
}
