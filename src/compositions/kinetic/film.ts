import { createScene, finish } from "../../shared/graph/scene.js";
import { feeling } from "./scenes/feeling.js";
import { fields } from "./scenes/fields.js";
import { opening } from "./scenes/opening.js";
import { round } from "./scenes/round.js";
import { openingShutters, waveShutter } from "./scenes/shutters.js";
import { wave } from "./scenes/wave.js";
import { timing } from "./timing.js";
import { registerFlight } from "./type/flight.js";

export function createFilm() {
  const composition = createScene("Round we go", timing.durationSeconds, timing.fps);
  registerFlight(composition);
  const backgrounds = fields(composition);
  return finish(composition, [
    backgrounds.paper,
    ...wave(composition),
    ...opening(composition),
    ...openingShutters(composition),
    waveShutter(composition),
    ...backgrounds.blue,
    feeling(composition),
    ...backgrounds.orange,
    round(composition),
    ...backgrounds.return,
    ...opening(composition, timing.frames),
    ...openingShutters(composition, timing.frames),
  ]);
}
