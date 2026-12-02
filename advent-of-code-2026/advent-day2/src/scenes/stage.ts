import { frame, nodes as n } from "@lumiscia/lumen-sdk";

import { group, type Raster, type Scene } from "../lib/nodes.js";
import { DEPTH_FAR, atmosphereShader } from "../shaders/atmosphere.js";
import { SKY } from "../theme.js";
import { FRAMES } from "../timing.js";
import { camera } from "./camera.js";
import { land } from "./land.js";
import { robot } from "./robot.js";
import { strip } from "./strip.js";
import { trail } from "./trail.js";

/** A key from high on the left that casts the shadows, and a cool fill from the right. */
const lights = (): Scene[] => [
  n.light_3d({
    rotation: [-52, -32, 0],
    intensity: 3.6,
    color: "#FFFDF6",
    cast_shadows: true,
    shadow_distance: 30,
    shadow_softness: 0.08,
  }),
  n.light_3d({ rotation: [-18, 70, 0], intensity: 1.0, color: "#F0E8FF" }),
];

/** The farm, the strip and the robot in 3D under the sky, its edges darkened for the text. */
export function stage(): Raster {
  const view = camera();
  const render = n.render_3d({
    supersample: 2,
    environment: 0.35,
    depth_far: DEPTH_FAR,
    scene: group(view, ...lights(), land(), strip(), trail(), robot()),
  });
  return {
    ...atmosphereShader.node({
      ...SKY,
      phase: frame.mul((2 * Math.PI) / FRAMES),
      vignette: 1,
    }),
    inputs: { source: [render.out.color, render.out.depth], camera: view },
  };
}
