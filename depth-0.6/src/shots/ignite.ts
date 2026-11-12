import {
  cos,
  ease,
  instance,
  key,
  keyframes,
  frame,
  mod,
  nodes as n,
  sin,
  time,
  vec3,
} from "@lumiscia/lumen-shared";
import { blob } from "../components/blob.js";
import { halo } from "../components/halo.js";
import { kick, morph } from "../components/motion.js";
import { view } from "../components/scene.js";
import type { Shot } from "./shot.js";

/** One blob bursts out of the dark with satellites in orbit, then rushes the camera. */
export const ignite: Shot = {
  name: "ignite",
  beats: 4,
  build: () => {
    const z = keyframes(
      frame,
      key(0, -40),
      key(16, -4, ease.outExpo),
      key(72, -2.2),
      key(96, 2.6, ease.inExpo),
    );
    const orbit = instance.mul(0.785398).add(time.mul(2.4));
    const reach = kick(3).mul(0.7).add(1.9);
    const hero = blob({ form: morph([0, 2, 8, 6], 14, 10), seed: 3, flow: 0.03 });
    return view(
      n.merge_3d({
        objects: [
          n.merge_3d({
            position: vec3(0, 0, z),
            rotation: vec3(sin(time.mul(3)).mul(20), cos(time.mul(2)).mul(25), time.mul(-150)),
            objects: [
              n.image_plane_3d({ width: 3.2, source: hero }),
              n.instance_3d({
                count: 8,
                position: vec3(
                  cos(orbit).mul(reach),
                  sin(orbit).mul(reach),
                  sin(orbit.mul(2)).mul(0.6),
                ),
                rotation: vec3(0, 0, instance.mul(45).add(time.mul(300))),
                scene: n.image_plane_3d({
                  width: 0.9,
                  source: blob({ form: morph([4, 9, 2], 10, 8), seed: 8, echoes: 2, ring: false }),
                }),
              }),
            ],
          }),
          n.instance_3d({
            count: 12,
            position: vec3(0, 0, mod(instance.mul(5).add(time.mul(34)), 60).sub(58)),
            rotation: vec3(0, 0, instance.mul(31).add(time.mul(90))),
            scene: n.image_plane_3d({ width: 11, source: halo(480, [4, 30]) }),
          }),
          n.camera_3d({ position: [0, 0, 3], fov: 56 }),
        ],
      }),
      { fog_density: 0.02 },
    );
  },
};
