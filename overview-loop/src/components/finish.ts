import { nodes as n } from "@lumiscia/lumen-shared";
import type { Raster } from "./pipeline.js";

/** A slight barrel lens with the colours split a little toward the corners, then sharpened. */
export const finish = (source: Raster): Raster =>
  n.sharpen({
    source: n.lens_distortion({
      source,
      k1: 0.035,
      chromatic_aberration: 0.0015,
      fit: "fill",
    }),
    amount: 0.35,
    radius: 1,
  });
