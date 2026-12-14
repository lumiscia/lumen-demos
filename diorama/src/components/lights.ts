import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";

/**
 * The light the island is shaded by: a key from high on the left, a little in front, casting
 * shadows, and a faint fill from low on the right that picks out the underside. At an intensity
 * of π a face square to a light takes its whole intensity, so the light pass reads as N·L.
 */
export const lights = (): Scene[] => [
  n.light_3d({
    light: "directional",
    rotation: [-42, -40, 0],
    intensity: Math.PI,
    cast_shadows: true,
    shadow_softness: 0.03,
  }),
  n.light_3d({ light: "directional", rotation: [25, 140, 0], intensity: Math.PI * 0.4 }),
];
