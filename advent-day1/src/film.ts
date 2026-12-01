import { Composition, ease, nodes as n, tween } from "@lumiscia/lumen-sdk";

import { stack, type Raster } from "./lib/draw.js";
import { bars } from "./scenes/bars.js";
import { equation } from "./scenes/equation.js";
import { stream } from "./scenes/stream.js";
import { titleCard } from "./scenes/title-card.js";
import { GROUND, H, W } from "./theme.js";
import { FPS, FRAMES, PUZZLE } from "./timing.js";

/** The puzzle, drifting slowly closer and turning a little off level the whole time it plays. */
function puzzle(): Raster {
  const scale = tween(1, 1.05, PUZZLE, FRAMES - PUZZLE, ease.inOutSine);
  return n.opacity({
    opacity: tween(0, 1, PUZZLE, 10),
    source: n.transform({
      source: stack(stream(), bars(), equation()),
      scale_x: scale,
      scale_y: scale,
      rotate: tween(-1.2, 0.6, PUZZLE, FRAMES - PUZZLE, ease.inOutSine),
    }),
  });
}

/** Advent of Code 2026, day 1, on the public example: a title card, then the tally. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 1",
      description:
        "The puzzle's 21 example container IDs stream in one at a time, six bars tally them live, the three most frequent lock in gold and multiply out to 186276.",
    },
  }).addOutput(stack(n.background({ paint: GROUND }), titleCard(), puzzle()));
}
