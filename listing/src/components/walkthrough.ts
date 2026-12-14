import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { fill, rect, render, type Raster } from "../lib/draw.js";
import type { Shot } from "../shots.js";
import { H, W, WHITE } from "../theme.js";
import { FRAMES, WIPE } from "../timing.js";
import { footage } from "./footage.js";

/** Width of a wipe's soft leading edge. */
const EDGE = 520;

/** A mask that sweeps in from the right from `start`, soft edge first, and covers the frame. */
function wipe(start: number): Raster {
  const width = W + EDGE;
  const x = e.tween(W, -EDGE, start, WIPE, "in_out_sine");
  return render(
    fill(rect(x, 0, width, H), {
      type: "linear",
      start: [0, 0.5],
      end: [1, 0.5],
      stops: [
        [0, "#FFFFFF00"],
        [EDGE / width, WHITE],
        [1, WHITE],
      ],
    }),
  );
}

/** The shots in order, each wiping softly over the one before; the last runs to the loop. */
export function walkthrough([first, ...rest]: readonly [Shot, ...Shot[]]): Raster {
  // A shot shows until the next one has wiped over it.
  const end = (next: Shot | undefined) => (next?.start ?? FRAMES - WIPE) + WIPE;
  return rest.reduce(
    (base, shot, i) =>
      n.merge({ base, overlay: footage(shot, end(rest[i + 1])), mask: wipe(shot.start) }),
    footage(first, end(rest[0])),
  );
}
