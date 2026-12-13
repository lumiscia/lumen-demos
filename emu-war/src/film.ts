import { composition, nodes as n } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";
import { captions } from "./components/captions.js";
import { vignette } from "./components/vignette.js";
import { stepped } from "./lib/tracks.js";
import { CUTS } from "./script.js";
import { army } from "./shots/army.js";
import { flock } from "./shots/flock.js";
import { retreat } from "./shots/retreat.js";
import { scatter } from "./shots/scatter.js";
import { FPS, H, W } from "./theme.js";

/** The four shots, cut on the sentences, under the vignette and captions. */
export function createFilm() {
  const film = n.switch({
    layers: [flock(), army(), scatter(), retreat()],
    selected_layer: stepped([
      [CUTS.flock, 0],
      [CUTS.army, 1],
      [CUTS.scatter, 2],
      [CUTS.retreat, 3],
    ]),
  });
  const overlay = n.render_2d({ drawing: n.merge_2d({ drawings: [vignette(), captions()] }) });
  return composition({
    assets,
    timeline: { fps: FPS, duration_frames: CUTS.end },
    render_settings: { width: W, height: H },
    metadata: {
      name: "The Great Emu War",
      description:
        "A stick-figure history short: in 1932 Australia's army fought the emus of Western Australia, and lost.",
    },
    root: n.multimerge({ layers: [film, overlay] }),
  });
}
