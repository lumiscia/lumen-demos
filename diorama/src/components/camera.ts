import { nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";

/** The camera looks down on the island from `ELEVATION` degrees, the view `VIEW` units high. */
const ELEVATION = 24;
const VIEW = 5.4;
const FOCUS = -0.2;
const DISTANCE = 30;

const RAD = Math.PI / 180;

/** A still orthographic camera, looking down at the island's middle from in front. */
export const camera = (): Scene =>
  n.camera_3d({
    projection: "orthographic",
    ortho_height: VIEW,
    position: [
      0,
      FOCUS + DISTANCE * Math.sin(ELEVATION * RAD),
      DISTANCE * Math.cos(ELEVATION * RAD),
    ],
    rotation: [-ELEVATION, 0, 0],
    near: 1,
    far: 80,
  });
