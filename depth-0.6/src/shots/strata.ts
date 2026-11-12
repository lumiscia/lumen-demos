import { cos, nodes as n, sin, time, tween, vec3 } from "@lumiscia/lumen-shared";
import { blob } from "../components/blob.js";
import { halo } from "../components/halo.js";
import { heat } from "../components/heat.js";
import { kick, morph } from "../components/motion.js";
import { view } from "../components/scene.js";
import { seeded } from "../lib/random.js";
import { BEAT } from "../theme.js";
import type { Shot } from "./shot.js";

const LAYERS = 13;
const SPACING = 3;

/** Blobs hung one behind another, each its own form and light, for the camera to fly through. */
const layers = () => {
  const next = seeded(17);
  return Array.from({ length: LAYERS }, (_, k) => {
    const order = Array.from({ length: 6 }, () => Math.floor(next() * 10));
    const spin = (next() - 0.5) * 160;
    return n.merge_3d({
      position: [(next() - 0.5) * 3.4, (next() - 0.5) * 2, -k * SPACING],
      rotation: vec3(
        sin(time.mul(1 + next())).mul(25),
        cos(time.mul(1 + next())).mul(25),
        time.mul(spin),
      ),
      objects: [
        n.image_plane_3d({
          width: 5.5,
          source: blob({
            form: morph(order, 22, 14),
            seed: 30 + k,
            flow: 0.015 + next() * 0.02,
            echoes: 6,
          }),
        }),
        n.image_plane_3d({
          width: 9,
          position: [0, 0, -0.6],
          source: halo(420 + next() * 120, [2, 22]),
        }),
      ],
    });
  });
};

/** The camera dives through the layers, swaying, as each one opens around it. */
export const strata: Shot = {
  name: "strata",
  beats: 10,
  build: () =>
    n.raster_multimerge({
      layers: [
        n.levels({
          output_white: 0.28,
          source: heat({
            seed: 9,
            scale: 640,
            evolution: time.mul(0.4),
            offset: [time.mul(-90), 0],
          }),
        }),
        view(
          n.merge_3d({
            objects: [
              ...layers(),
              n.camera_3d({
                position: vec3(
                  sin(time.mul(1.3)).mul(1.1),
                  cos(time.mul(0.9)).mul(0.6),
                  tween(4, -(LAYERS - 1) * SPACING + 2.4, 0, BEAT * 10),
                ),
                rotation: vec3(
                  sin(time.mul(1.1)).mul(9),
                  cos(time.mul(0.8)).mul(11),
                  time.mul(30).add(kick(5).mul(8)),
                ),
                fov: 66,
              }),
            ],
          }),
          { fog_density: 0.035 },
        ),
      ],
    }),
};
