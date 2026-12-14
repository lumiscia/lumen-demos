import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";

import type { Lens } from "./lens.js";

export type Layer = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;

/** Shutter angle of the smear things leave as the camera moves. */
export const SHUTTER = 160;

/** Pixels a point near the frame's edge must move in a frame before drawings blur with it. */
const BLUR_SPEED = 2;

/** A layer of nothing, for a switch's empty choice and a shader's unread source. */
export const clear = (): Layer => n.background({ paint: "#00000000" });

/**
 * The drawings rasterized together in one pass, later ones over earlier ones, and blurred along
 * the camera's motion while it moves fast enough for that to show.
 */
export function draw(lens: Lens, ...drawings: readonly Drawing[]): Layer {
  const sharp = n.render_2d({ drawing: n.merge_2d({ drawings }) });
  return n.switch({
    selected_layer: e.when(lens.speed(e.frame).gt(BLUR_SPEED), 1, 0),
    layers: [sharp, n.motion_blur({ shutter: SHUTTER, source: sharp })],
  });
}
