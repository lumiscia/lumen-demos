import { nodes as n } from "@lumiscia/lumen-shared";

import { H, W } from "../theme.js";
import type { Drawing } from "./nodes.js";

/** A soft darkening toward the corners, over footage and figures alike. */
export const vignette = (): Drawing =>
  n.fill_2d({
    geometry: n.shape_2d({ width: W, height: H }),
    paint: {
      type: "radial",
      center: [0.5, 0.45],
      radius: [0.85, 0.62],
      stops: [
        [0.55, "#00000000"],
        [1, "#1A0E0566"],
      ],
    },
  });
