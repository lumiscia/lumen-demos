import { nodes as n } from "@lumiscia/lumen-shared";
import { box } from "../lib/forms.js";
import type { Hex } from "../theme.js";
import { masked, rect, stack, type Box, type Layer, type Raster } from "./layers.js";

export interface FrameOptions {
  /** The opening the picture shows through. */
  readonly opening: Box;
  readonly border: number;
  readonly moulding: Hex;
  readonly shadow: Hex;
}

/** `picture` seen through a picture frame's opening, over the frame's soft shadow. */
export function framed(
  picture: Raster,
  { opening, border, moulding, shadow }: FrameOptions,
): Layer {
  const outer = { ...opening, w: opening.w + 2 * border, h: opening.h + 2 * border };
  return stack(
    n.path({
      data: box(outer.w, outer.h),
      position: [outer.cx + 14, outer.cy + 30],
      fill_paint: shadow,
      feather: 80,
      opacity: 0.55,
    }),
    rect(outer, moulding),
    masked(picture, rect(opening)),
  );
}
