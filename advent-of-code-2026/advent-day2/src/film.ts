import { composition } from "@lumiscia/lumen-shared";

import { stack } from "./lib/nodes.js";
import { hud } from "./scenes/hud.js";
import { stage } from "./scenes/stage.js";
import { FONTS, H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** Advent of Code 2026, day 2, on the public example: a robot hopping along a rainbow strip. */
export function createFilm() {
  return composition({
    assets: FONTS,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 2",
      description:
        "The puzzle's example program, obbvb, run by a 3D robot that hops along a rainbow strip of waypoints to the next of each colour, for a distance of 16.",
    },
    root: stack(stage(), hud()),
  });
}
