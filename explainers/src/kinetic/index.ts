import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop } from "../components/primitives.js";
import { flightSegment } from "./lib/flight.js";
import { closing } from "./scenes/closing.js";
import { feeling } from "./scenes/feeling.js";
import { folds } from "./scenes/folds.js";
import { impacts, journey } from "./scenes/journey.js";
import { baseline, line } from "./scenes/line.js";
import { orbits } from "./scenes/orbits.js";
import { round } from "./scenes/round.js";
import { columns, stripes } from "./scenes/wave.js";
import { duration } from "./timing.js";

/** Round we go: one full stop splashes into a line, rides a wave and goes round. */
export const kinetic = defineComposition({
  name: "round-we-go",
  duration,
  build: (composition) => {
    composition.addFunction(flightSegment);
    const ripples = impacts();
    return n.raster_multimerge({
      layers: [
        backdrop(),
        ...stripes(),
        baseline(),
        ...ripples.paper,
        ...columns(),
        line(),
        ...feeling(),
        ...ripples.blue,
        ...folds(),
        ...orbits(),
        ...round(),
        ...ripples.orange,
        closing(),
        ...ripples.close,
        ...journey(),
      ],
    });
  },
});
