import { Composition } from "@lumiscia/lumen-sdk";

import { stack } from "./lib/draw.js";
import { crates } from "./scenes/crates.js";
import { equation } from "./scenes/equation.js";
import { backdrop } from "./scenes/ground.js";
import { intro } from "./scenes/intro.js";
import { volume } from "./scenes/volume.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** Advent of Code 2026, day 1, on the public example: the problem, the tally, then the box. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 1",
      description:
        "The puzzle's 21 example container IDs as coloured crates in a dusty shed: they stack into a count per ID, the stacks rank, and the three tallest measure out a 57 × 43 × 76 box whose volume is the answer, 186276.",
    },
  }).addOutput(stack(...backdrop(), intro(), crates(), volume(), equation()));
}
