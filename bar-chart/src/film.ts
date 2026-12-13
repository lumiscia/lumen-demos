import { composition, type Composition } from "@lumiscia/lumen-shared";

import { finish } from "./components/finish.js";
import { scene } from "./components/scene.js";
import { H, W } from "./theme.js";
import { DAY, FPS } from "./timing.js";

/** One day of the bar chart, from noon to dawn and back to noon. */
export function createFilm(): Composition {
  return composition({
    timeline: { fps: FPS, duration_frames: DAY },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Bar chart",
      description:
        "Seven bars in seven colours re-rank on every beat: climbers lift over the others on a hard shadow, fallers sink under, and the sky wipes from noon to dusk, night and dawn in a seamless eight-second loop.",
    },
    root: finish(scene()),
  });
}
