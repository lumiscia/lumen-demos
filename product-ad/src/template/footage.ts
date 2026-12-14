import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { clipTo, outline, type Raster } from "../components/draw.js";
import { CLIP } from "../product.js";
import { AD } from "../theme.js";
import { CUE, FRAMES } from "../timing.js";

/**
 * The clip filling the ad with rounded corners, `CLIP.lead` frames in. Over the last frames it
 * dissolves into the moment the next loop opens on.
 */
export function footage(clip: Raster): Raster {
  const at = (shift: number) =>
    n.time_remap({ frame: e.max(0, e.frame.add(CLIP.lead + shift)), source: clip });
  const looped = n.merge({
    base: at(0),
    overlay: at(-FRAMES),
    opacity: e.tween(0, 1, CUE.dissolve, FRAMES - CUE.dissolve, "in_out_sine"),
  });
  const filled = n.resize({ source: looped, mode: "fill", width: AD.width, height: AD.height });
  return clipTo(filled, outline({ x: 0, y: 0, ...AD }, 18));
}
