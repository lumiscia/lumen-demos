import { nodes as n, type NodeValue } from "@lumiscia/lumen-shared";

import { SPLIT } from "../theme.js";

type Raster = NodeValue<"raster">;

/** The wide scene in frame, its content moved `by` pixels to the right. */
const inFrame = (scene: Raster, by: number): Raster =>
  n.transform({ source: scene, translate_x: by - SPLIT, sampling: "nearest" });

/**
 * The scene from `scene()` brought into frame with its red channel `SPLIT` pixels to the right and
 * its blue to the left, then lightly sharpened.
 */
export function finish(scene: Raster): Raster {
  const red = n.channels({
    source: inFrame(scene, 0),
    other: inFrame(scene, SPLIT),
    red: "other_red",
  });
  const split = n.channels({ source: red, other: inFrame(scene, -SPLIT), blue: "other_blue" });
  return n.sharpen({ source: split, amount: 0.6, radius: 1.5 });
}
