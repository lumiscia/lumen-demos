import { Composition, ease, nodes as n, tween } from "@lumiscia/lumen-sdk";

import { stack } from "./lib/draw.js";
import { bars } from "./scenes/bars.js";
import { equation } from "./scenes/equation.js";
import { intro } from "./scenes/intro.js";
import { stream } from "./scenes/stream.js";
import { titleCard } from "./scenes/title-card.js";
import { GROUND, H, W } from "./theme.js";
import { FPS, FRAMES, INTRO } from "./timing.js";

/** Advent of Code 2026, day 1, on the public example: a title card, the problem, then the tally. */
export function createFilm(): Composition {
  // The puzzle pushes in slowly the whole time it plays.
  const scale = tween(1, 1.03, INTRO.in, FRAMES - INTRO.in, ease.inOutSine);
  const puzzle = n.transform({
    source: stack(intro(), stream(), bars(), equation()),
    scale_x: scale,
    scale_y: scale,
  });
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 1",
      description:
        "The problem in three lines, then the puzzle's 21 example container IDs stream in one at a time, six bars tally them live, and the three most frequent lock in red and multiply out to 186276.",
    },
  }).addOutput(stack(n.background({ paint: GROUND }), titleCard(), puzzle));
}
