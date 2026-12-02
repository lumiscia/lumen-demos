import { nodes as n } from "@lumiscia/lumen-sdk";

import type { Point } from "../layout.js";
import type { Material, Scene } from "./nodes.js";

/** Coarser versions of `shape_3d`'s round shapes, for things drawn by the hundred. */

/** An ellipsoid centred on `position`. */
export function blob(size: Point, position: Point, material: Material, segments = 12): Scene {
  const steps = Math.max(5, Math.round(segments / 2));
  const profile = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (Math.PI * i) / steps;
    return `${(Math.sin(angle) * 50).toFixed(2)} ${(-Math.cos(angle) * 50).toFixed(2)}`;
  });
  return n.lathe_3d({
    geometry: n.path_2d({ data: `M ${profile.join(" L ")} Z` }),
    segments,
    position,
    scale: size,
    material,
  });
}

/** A post `height` tall standing on `base`, open at its ends. */
export function post(width: number, height: number, base: Point, material: Material): Scene {
  return n.lathe_3d({
    geometry: n.path_2d({ data: "M 50 0 L 50 -100" }),
    segments: 6,
    position: base,
    scale: [width, height, width],
    material,
  });
}
