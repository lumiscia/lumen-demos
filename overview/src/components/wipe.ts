import { ease, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { H, ORANGE, W, WHITE } from "../theme.js";
import { masked, stack, type Layer, type Raster } from "./layers.js";
import { stroke } from "./shapes.js";

const SLANT = 300;

/**
 * `content` uncovered behind a slanted edge that crosses the frame from the left over `frames`
 * from frame 0, with a line riding the edge. Whatever is under it shows until the edge has passed.
 */
export function wipe(content: Raster, frames: number): Layer {
  const far = -(W + SLANT + 400);
  const position = vec2(tween(-40, W + SLANT + 40, 0, frames, ease.inOutCubic), 0);
  const cover = n.path({
    data: `M ${-SLANT} -40 L ${far} -40 L ${far} ${H + 40} L 0 ${H + 40} Z`,
    fill_paint: WHITE,
    position,
  });
  const edge = stroke({
    data: `M ${-(SLANT + 10)} -40 L -10 ${H + 40}`,
    paint: ORANGE,
    width: 8,
    position,
  });
  return masked(stack(content, edge), cover);
}
