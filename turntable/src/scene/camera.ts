import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";

/** A long lens slightly above the seat, looking down at the model's middle. */
export const camera: Scene = n.camera_3d({
  position: [0, 1.0, 3.5],
  look_at: true,
  target: [0, 0.3, 0],
  fov: 24,
  near: 0.1,
  far: 20,
});
