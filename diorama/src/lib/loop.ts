import { expressions as e } from "@lumiscia/lumen-shared";

import { FRAMES } from "../theme.js";

/** The loop as an angle: a whole turn, in radians, from frame 0 round to the frame after the last. */
export const loop = e.frame.mul((2 * Math.PI) / FRAMES);
