import { expressions as e } from "@lumiscia/lumen-shared";

import { H, ORANGE, W, WHITE } from "../theme.js";
import { draw, filled, path, stroked } from "./draw.js";
import { masked, stack, type Layer, type Raster } from "./layers.js";

const SLANT = 300;

/**
 * `content` uncovered behind a slanted edge that crosses the frame from the left over `frames`
 * from frame 0, with a line riding the edge. Whatever is under it shows until the edge has passed.
 */
export function wipe(content: Raster, frames: number): Layer {
  const far = -(W + SLANT + 400);
  const position = e.vec2(e.tween(-40, W + SLANT + 40, 0, frames, "in_out_cubic"), 0);
  const cover = filled(
    path(`M ${-SLANT} -40 L ${far} -40 L ${far} ${H + 40} L 0 ${H + 40} Z`, { position }),
    WHITE,
  );
  const edge = stroked(path(`M ${-(SLANT + 10)} -40 L -10 ${H + 40}`, { position }), ORANGE, 8);
  return masked(stack(content, draw(edge)), draw(cover));
}
