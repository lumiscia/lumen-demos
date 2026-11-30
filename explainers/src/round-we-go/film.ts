import { defineComposition } from "@lumiscia/lumen-sdk";
import { backdrop, compose } from "../lib/draw.js";
import { palette } from "../theme.js";
import { closing } from "./scenes/closing.js";
import { feeling } from "./scenes/feeling.js";
import { folds } from "./scenes/folds.js";
import { impacts } from "./scenes/impacts.js";
import { journey } from "./scenes/journey.js";
import { baseline, line } from "./scenes/line.js";
import { orbits } from "./scenes/orbits.js";
import { round } from "./scenes/round.js";
import { columns, stripes } from "./scenes/wave.js";
import { duration } from "./timing.js";

/** Round we go: one full stop splashes into a line, rides a wave and goes round. */
export const roundWeGo = defineComposition({
  name: "round-we-go",
  duration,
  build: () => {
    const rings = impacts();
    return compose([
      backdrop(palette.paper),
      ...stripes(),
      baseline(),
      ...rings.paper,
      ...columns(),
      line(),
      ...feeling(),
      ...rings.blue,
      ...folds(),
      ...orbits(),
      ...round(),
      ...rings.orange,
      closing(),
      ...rings.close,
      ...journey(),
    ]);
  },
});
