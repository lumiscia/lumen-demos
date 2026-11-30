import { nodes as n } from "@lumiscia/lumen-shared";
import { SPLIT } from "../theme.js";
import type { Raster } from "./chart.js";

const shifted = (source: Raster, by: number): Raster =>
  n.transform({ source, translate_x: by, sampling: "nearest" });

/**
 * The scene, drawn `SPLIT` pixels wider each side, brought into frame with its red channel to the
 * right and its blue to the left, then lightly sharpened.
 */
export function finish(scene: Raster): Raster {
  const red = n.channels({ source: shifted(scene, -SPLIT), other: scene, red: "other_red" });
  const split = n.channels({
    source: red,
    other: shifted(scene, -2 * SPLIT),
    blue: "other_blue",
  });
  return n.sharpen({ source: split, amount: 0.6, radius: 1.5 });
}
