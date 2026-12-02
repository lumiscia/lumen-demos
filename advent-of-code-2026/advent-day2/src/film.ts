import { Composition } from "@lumiscia/lumen-sdk";

import { stack } from "./lib/nodes.js";
import { hud } from "./scenes/hud.js";
import { stage } from "./scenes/stage.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** Advent of Code 2026, day 2, on the public example: a robot hopping along a rainbow strip. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 2",
      description:
        "The puzzle's example program, obbvb, run by a 3D robot that hops along a rainbow strip of waypoints to the next of each colour, for a distance of 16.",
    },
  }).addOutput(stack(stage(), hud()));
}
