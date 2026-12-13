import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Product } from "../product.js";
import type { Scene } from "../lib/nodes.js";
import { FRAMES } from "../timing.js";

/** The model's turn on the first frame, so it opens at a three-quarter view. */
const START_YAW = -30;

/** The model turning once a loop at an even pace, so the last frame runs into the first. */
export const turningModel = (source: Product["model"]): Scene =>
  n.model_3d({
    source,
    rotation: e.vec3(0, e.frame.mul(360 / FRAMES).add(START_YAW), 0),
  });
