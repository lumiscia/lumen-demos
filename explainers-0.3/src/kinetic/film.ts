import { palette } from "../shared/palette.js";
import type { Composition } from "@lumiscia/lumen-shared";
import { composite, rectangle } from "../shared/scene.js";
import { folds } from "./motifs/folds.js";
import { orbits } from "./motifs/rings.js";
import { columns, stripes } from "./motifs/stripes.js";
import { feeling } from "./scenes/feeling.js";
import { closing } from "./scenes/closing.js";
import { impacts, journey } from "./scenes/journey.js";
import { baseline, line } from "./scenes/line.js";
import { round } from "./scenes/round.js";
import { registerFlight } from "./type/flight.js";

export function build(composition: Composition) {
  registerFlight(composition);
  const ripples = impacts(composition);
  return composite(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    ...stripes(composition),
    baseline(composition),
    ...ripples.paper,
    ...columns(composition),
    line(composition),
    ...feeling(composition),
    ...ripples.blue,
    ...folds(composition),
    ...orbits(composition),
    ...round(composition),
    ...ripples.orange,
    closing(composition),
    ...ripples.close,
    ...journey(composition),
  ]);
}
