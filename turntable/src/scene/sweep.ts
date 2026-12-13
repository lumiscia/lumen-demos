import { nodes as n } from "@lumiscia/lumen-shared";

import { H, STAGE_X, W } from "../layout.js";
import type { Raster } from "../lib/nodes.js";
import { EDGE, LIGHT, PAPER } from "../theme.js";

/** The seamless studio sweep: a soft pool of light behind the model, falling off to the edges. */
export const sweep = (): Raster =>
  n.background({
    paint: {
      type: "radial",
      units: "user_space",
      center: [STAGE_X, H * 0.46],
      radius: [W * 0.62, H * 0.8],
      stops: [
        [0, LIGHT],
        [0.45, PAPER],
        [1, EDGE],
      ],
    },
  });
