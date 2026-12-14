import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Layer } from "./layers.js";
import type { Lens } from "./lens.js";

/**
 * The camera's own blur, then grain. While the zoom moves fast the frame streaks out from its
 * middle and softens, in step with the zoom's speed. Frames where the zoom is slow skip the blur.
 */
export function finish(source: Layer, lens: Lens): Layer {
  const speed = lens.zoomSpeed(e.frame);
  const amount = e.clamp(speed.mul(2.4), 0, 0.2);
  const blurred = n.zoom_blur({
    amount,
    source: n.blur({ radius: e.clamp(speed.mul(80), 0, 8), source }),
  });
  return n.film_grain({
    amount: 0.013,
    size: 1,
    response: 0,
    seed: e.frame,
    source: n.switch({ selected_layer: e.when(amount.gt(0.006), 1, 0), layers: [source, blurred] }),
  });
}
