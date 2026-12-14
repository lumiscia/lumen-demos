import { nodes as n } from "@lumiscia/lumen-shared";

import type { Point } from "../layout.js";
import type { Material, Scene } from "./nodes.js";

export const sphere = (size: Point, position: Point, material: Material): Scene =>
  n.shape_3d({ shape: "sphere", size, position, material });

export const cylinder = (
  size: Point,
  position: Point,
  material: Material,
  rotation: Point = [0, 0, 0],
): Scene => n.shape_3d({ shape: "cylinder", size, position, rotation, material });

/** A coarse ellipsoid, for things drawn by the hundred. */
export function blob(size: Point, position: Point, material: Material, segments: number): Scene {
  const steps = segments / 2;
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

/** A coarse post `height` tall standing on the origin, open at its ends. */
export const post = (width: number, height: number, material: Material): Scene =>
  n.lathe_3d({
    geometry: n.path_2d({ data: "M 50 0 L 50 -100" }),
    segments: 6,
    scale: [width, height, width],
    material,
  });
