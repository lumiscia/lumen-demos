import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { copy } from "./copy.js";
import { product } from "./data.js";
import { backdrop, turntable } from "./stage.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Turntable",
      description: "A product turntable rendered from one catalogue row.",
    },
  });
  return composition.addOutput(
    n.raster_multimerge({ layers: [backdrop(), turntable(product.model), copy(product)] }),
  );
}
