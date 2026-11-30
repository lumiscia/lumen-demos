import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { captions, progressBar } from "./captions.js";
import { footage } from "./footage.js";
import { CLIP, CLIP_OFFSET, FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Captions",
      description: "A talking-head clip with word-by-word captions and punch-in zooms.",
    },
  });
  composition.addAudio({
    source: CLIP.source,
    startSeconds: 0,
    durationSeconds: FRAMES / FPS,
    offsetSeconds: CLIP_OFFSET,
    fadeInSeconds: 0.05,
    fadeOutSeconds: 0.15,
  });
  return composition.addOutput(
    n.raster_multimerge({ layers: [footage(), captions(), progressBar(FRAMES)] }),
  );
}
