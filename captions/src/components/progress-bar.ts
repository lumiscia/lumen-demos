import { nodes as n, tween, type Num } from "@lumiscia/lumen-shared";

import type { Raster } from "../lib/raster.js";
import { TRACK, W, WHITE, type Hex } from "../theme.js";
import { FRAMES } from "../timing.js";

const HEIGHT = 7;

const bar = (width: Num, paint: Hex) =>
  n.fill_2d({ geometry: n.shape_2d({ width, height: HEIGHT }), paint });

/** A thin bar along the top that fills over the loop. */
export function progressBar(): Raster {
  return n.render_2d({
    drawing: n.merge_2d({ drawings: [bar(W, TRACK), bar(tween(0, W, 0, FRAMES - 1), WHITE)] }),
  });
}
