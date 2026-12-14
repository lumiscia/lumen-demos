import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Pt } from "../lib/vec.js";
import { footage, type Plate } from "./footage.js";
import type { Drawing, Raster } from "./nodes.js";

export interface Shot {
  readonly from: number;
  readonly to: number;
  readonly plate: Plate;
  /** The figures, back to front. */
  readonly figures: readonly Drawing[];
  /** The slow camera push across the shot: zoom from the first value to the second about `pivot`. */
  readonly push: { readonly pivot: Pt; readonly zoom: readonly [number, number] };
}

/**
 * Figures over their footage under one camera push. The figures stay vector under the push and
 * draw in one `render_2d` pass.
 */
export function shot({ from, to, plate, figures, push }: Shot): Raster {
  const zoom = e.tween(push.zoom[0], push.zoom[1], from, to - from, "in_out_sine");
  const cast = n.render_2d({
    drawing: n.merge_2d({ drawings: figures, anchor: push.pivot, scale: e.vec2(zoom, zoom) }),
  });
  return n.multimerge({ layers: [footage(plate, zoom, push.pivot), cast] });
}
