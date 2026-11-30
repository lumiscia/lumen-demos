import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { bars, coldestMark, grid, line, recordMark, tipMark } from "./chart.js";
import { RECORD } from "./facts.js";
import { axes, coldestCallout, headline, recordCallout, source, tipLabel } from "./labels.js";
import { FPS, FRAMES, H, PAPER, W } from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Record heat",
      description: `NASA GISTEMP global temperature anomalies drawn year by year to ${RECORD.year}, the warmest on record.`,
    },
  });
  return composition.addOutput(
    n.raster_multimerge({
      layers: [
        n.background({ paint: PAPER }),
        ...grid(),
        ...bars(),
        ...axes(),
        line(),
        tipMark(),
        tipLabel(),
        coldestMark(),
        coldestCallout(),
        ...recordMark(),
        ...recordCallout(),
        ...headline(),
        source(),
      ],
    }),
  );
}
