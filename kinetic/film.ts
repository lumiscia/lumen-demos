import { palette } from "../src/shared/design/palette.js";
import { createScene, finish, rectangle } from "../src/shared/graph/scene.js";
import { folds } from "./motifs/folds.js";
import { orbits } from "./motifs/rings.js";
import { columns, stripes } from "./motifs/stripes.js";
import { feeling } from "./scenes/feeling.js";
import { closing } from "./scenes/closing.js";
import { impacts, journey } from "./scenes/journey.js";
import { baseline, line } from "./scenes/line.js";
import { round } from "./scenes/round.js";
import { timing } from "./timing.js";
import { registerFlight } from "./type/flight.js";

export function createFilm() {
  const composition = createScene("Round we go", timing.durationSeconds, timing.fps);
  registerFlight(composition);
  const ripples = impacts(composition);
  return finish(composition, [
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
