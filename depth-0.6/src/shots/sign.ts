import { ease, frame, nodes as n, sin, time, tween, vec3 } from "@lumiscia/lumen-shared";
import { glitch } from "../components/glitch.js";
import { view } from "../components/scene.js";
import { BEAT, LIGHTS, SANS } from "../theme.js";
import type { Shot } from "./shot.js";
import { tunnelScene } from "./tunnel.js";

/** "0.6" in chrome, thrown in spinning from the dark down the tunnel, then torn apart. */
export const sign: Shot = {
  name: "sign",
  beats: 6,
  build: () => {
    const title = n.merge_3d({
      objects: [
        n.text_3d({
          content: "0.6",
          font_family: SANS,
          font_weight: 800,
          font_size: 2.4,
          depth: 0.7,
          bevel_size: 0.05,
          color: "#ff9ad5",
          metallic: 1,
          roughness: 0.24,
          position: vec3(0, 0, tween(-26, 0, 0, 70, ease.outExpo)),
          rotation: vec3(
            sin(time.mul(1.7)).mul(14),
            tween(900, 0, 0, 80, ease.outExpo).add(sin(time.mul(2.3)).mul(18)),
            0,
          ),
        }),
        n.light_3d({ light: "point", color: LIGHTS.orange, intensity: 70, position: [-3, 1.5, 3] }),
        n.light_3d({ light: "point", color: LIGHTS.blue, intensity: 70, position: [3, -1, 3] }),
        n.light_3d({ light: "point", color: LIGHTS.magenta, intensity: 90, position: [0, 2.5, 4] }),
        n.camera_3d({ position: [0, 0, 5], fov: 48 }),
      ],
    });
    return glitch(
      n.raster_multimerge({
        layers: [
          n.levels({ output_white: 0.45, source: view(tunnelScene(5), { fog_density: 0.06 }) }),
          view(title, { exposure: 0.6, environment: 1.4 }),
        ],
      }),
      {
        crush: tween(0, 260, BEAT * 5, BEAT, ease.inExpo),
        tear: tween(0, 0.8, BEAT * 5, BEAT, ease.inQuad),
        slide: 400,
        band: 18,
        split: tween(0, 60, BEAT * 5, BEAT),
        seed: frame,
      },
    );
  },
};
