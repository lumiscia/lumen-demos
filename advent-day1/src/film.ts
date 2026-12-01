import { Composition, nodes as n } from "@lumiscia/lumen-sdk";

import { stack } from "./lib/draw.js";
import { bars } from "./scenes/bars.js";
import { equation } from "./scenes/equation.js";
import { intro } from "./scenes/intro.js";
import { stream } from "./scenes/stream.js";
import { GROUND, H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** Advent of Code 2026, day 1, on the public example: the problem, then the tally. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 1",
      description:
        "The problem in three lines, then the puzzle's 21 example container IDs stream in one at a time, six bars tally them live, and the three most frequent lock in red and multiply out to 186276.",
    },
  }).addOutput(stack(n.background({ paint: GROUND }), intro(), stream(), bars(), equation()));
}
