import { defineComposition } from "@lumiscia/lumen-shared";
import { backdrop, compose } from "../lib/draw.js";
import { fonts, palette } from "../theme.js";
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

const rings = impacts();

/** Round we go: one full stop splashes into a line, rides a wave and goes round. */
export const roundWeGo = defineComposition({
  name: "round-we-go",
  assets: { Geist: fonts.sans, "Instrument Serif": fonts.serif },
  timeline: { duration_frames: duration },
  root: compose([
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
  ]),
});
