import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { agentCard, scrim } from "./agent-card.js";
import { listing } from "./data.js";
import { lowerThird, shade } from "./lower-third.js";
import { walkthrough } from "./shots.js";
import { FPS, FRAMES, H, W } from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Listing",
      description: "A real-estate listing video rendered from one listing row.",
    },
  });
  return composition.addOutput(
    n.raster_multimerge({
      layers: [walkthrough(), shade(), lowerThird(listing), scrim(), agentCard(listing)],
    }),
  );
}
