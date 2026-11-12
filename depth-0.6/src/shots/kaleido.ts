import {
  frame,
  key,
  keyframes,
  ease,
  nodes as n,
  sin,
  time,
  vec2,
  vec3,
} from "@lumiscia/lumen-shared";
import { glitch } from "../components/glitch.js";
import { heat } from "../components/heat.js";
import { view } from "../components/scene.js";
import { BEAT, HEAT } from "../theme.js";
import type { Shot } from "./shot.js";

const RINGS = 7;

/** Nested chrome rings, each spinning on its own axes about a white-hot core. */
const gyroscope = () =>
  n.merge_3d({
    objects: [
      ...Array.from({ length: RINGS }, (_, k) => {
        const size = 4.6 * 0.8 ** k;
        const colour = (HEAT[3 + (k % 5)] as readonly [number, `#${string}`])[1];
        return n.shape_3d({
          shape: "torus",
          size: [size, size, size],
          color: colour,
          metallic: 1,
          roughness: 0.18,
          rotation: vec3(time.mul(70 + k * 23), time.mul(-40 + k * 31), time.mul(k % 2 ? 55 : -35)),
        });
      }),
      n.shape_3d({ shape: "sphere", size: [0.7, 0.7, 0.7], color: "#ffe0a0", emissive: 6 }),
      n.light_3d({ light: "point", color: "#ff8a3c", intensity: 40, position: [-3, 2, 3] }),
      n.light_3d({ light: "point", color: "#3f5bd6", intensity: 50, position: [3, -2, 2] }),
      n.camera_3d({ position: vec3(sin(time.mul(0.8)).mul(1.2), 0, 7), look_at: true, fov: 44 }),
    ],
  });

const tiles = (at: number, x: number, y: number) => key(at, vec2(x, y), ease.hold);

/** The gyroscope mirrored into a kaleidoscope that splits further on every beat. */
export const kaleido: Shot = {
  name: "kaleido",
  beats: 10,
  build: () =>
    glitch(
      n.raster_multimerge({
        layers: [
          n.levels({
            output_white: 0.35,
            source: heat({ seed: 4, scale: 520, evolution: frame.mul(0.01) }),
          }),
          view(gyroscope(), { exposure: 0.4 }),
        ],
      }),
      {
        tile: keyframes(
          frame,
          tiles(0, 1, 1),
          tiles(BEAT * 2, 2, 1),
          tiles(BEAT * 3, 2, 2),
          tiles(BEAT * 4, 3, 2),
          tiles(BEAT * 5, 4, 3),
          tiles(BEAT * 6, 6, 4),
          tiles(BEAT * 7, 3, 3),
          tiles(BEAT * 8, 8, 6),
          tiles(BEAT * 9, 1, 1),
        ),
        twist: sin(time.mul(1.7)).mul(1.4),
        wave: vec2(sin(time.mul(3)).mul(18), 3),
      },
    ),
};
