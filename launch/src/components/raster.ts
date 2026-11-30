import { nodes as n, type HexColor } from "@lumiscia/lumen-sdk";
import { SHADOW } from "../theme.js";
import type { Raster, ShadowOptions } from "./draw.js";

export function bg(color: HexColor): Raster {
  return n.background({ paint: color });
}

/** Rasters one over another, the first lowest. */
export function stack(...layers: Raster[]): Raster {
  return n.raster_multimerge({ layers });
}

/** `source` over a soft warm shadow of everything it covers. */
export function shadowedRaster(
  source: Raster,
  { dx = 8, dy = 12, radius = 14, opacity = 0.3 }: ShadowOptions = {},
): Raster {
  return n.shadow({ color: SHADOW, offset_x: dx, offset_y: dy, radius, opacity, source });
}

/** A flat `color` wherever the soft white-on-black `mask` is brighter than `lo`..`hi`, hard-edged. */
export function crisp(mask: Raster, color: HexColor, lo: number, hi: number): Raster {
  const edge = n.levels({ black_point: lo, white_point: hi, source: mask });
  return n.channels({ source: bg(color), other: edge, alpha: "other_luma" });
}
