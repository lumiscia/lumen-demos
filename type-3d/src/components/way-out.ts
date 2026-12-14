import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";

/** The matte name of a room's way out, which shows the next room wherever it can be seen. */
export const WAY_OUT = "way_out";

/** `scene` as the room's way out. */
export function wayOut(scene: Scene): Scene {
  return n.merge_3d({ matte: WAY_OUT, objects: [scene] });
}
