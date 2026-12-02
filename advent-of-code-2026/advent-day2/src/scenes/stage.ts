import { nodes as n } from "@lumiscia/lumen-sdk";

import { group, stack, type Raster, type Scene } from "../lib/nodes.js";
import { SKY } from "../theme.js";
import { camera } from "./camera.js";
import { FOG, land } from "./land.js";
import { robot } from "./robot.js";
import { strip } from "./strip.js";
import { trail } from "./trail.js";

/** A key from high on the left that casts the shadows, and a cool fill from the right. */
const lights = (): Scene[] => [
  n.light_3d({
    rotation: [-52, -32, 0],
    intensity: 3.3,
    color: "#FFFDF6",
    cast_shadows: true,
    shadow_distance: 34,
    shadow_softness: 0.08,
  }),
  n.light_3d({ rotation: [-18, 70, 0], intensity: 0.8, color: "#E4ECFF" }),
];

/** The farm, the strip and the robot in 3D, under a plain sky. */
export const stage = (): Raster =>
  stack(
    n.background({ paint: SKY }),
    n.render_3d({
      ...FOG,
      supersample: 2,
      environment: 0.55,
      scene: group(camera(), ...lights(), land(), strip(), trail(), robot()),
    }),
  );
