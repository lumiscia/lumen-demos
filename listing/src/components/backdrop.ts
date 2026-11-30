import { ease } from "@lumiscia/lumen-sdk";

import { fill, rect, render, type Raster } from "../lib/draw.js";
import { enter } from "../lib/motion.js";
import { H, SCRIM, SHADE, W } from "../theme.js";
import { CUE } from "../timing.js";

/**
 * What sits between the footage and the type: a shade along the bottom that keeps the lower
 * third legible on bright rooms, and a scrim that darkens the last shot under the agent card
 * and lifts before the loop cuts back to the start.
 */
export function backdrop(): Raster {
  const top = H * 0.42;
  const scrim = enter(CUE.scrim, 22, ease.inOutSine).sub(
    enter(CUE.agentOut + 4, 13, ease.inOutSine),
  );
  return render(
    fill(rect(0, top, W, H - top), SHADE),
    fill(rect(0, 0, W, H), SCRIM, { opacity: scrim.mul(0.5) }),
  );
}
