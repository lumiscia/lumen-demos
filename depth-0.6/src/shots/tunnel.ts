import { cos, instance, mod, nodes as n, sin, time, vec3 } from "@lumiscia/lumen-shared";
import { blob } from "../components/blob.js";
import { halo } from "../components/halo.js";
import { kick, morph } from "../components/motion.js";
import { view } from "../components/scene.js";
import type { Shot } from "./shot.js";

const PLATES = 260;
const GAP = 0.3;
const LENGTH = PLATES * GAP;

/** Blobs spiralling past the camera down an endless tunnel, ringed every few metres. */
export const tunnelScene = (speed = 9) => {
  const angle = instance.mul(2.399963).add(time.mul(0.8));
  const radius = sin(instance.mul(0.37).add(time.mul(3)))
    .mul(0.6)
    .add(kick(4).mul(0.9))
    .add(2.1);
  const along = (gap: number, length: number) =>
    mod(instance.mul(gap).add(time.mul(speed)), length).sub(length - 2);
  const plates = n.instance_3d({
    count: PLATES,
    position: vec3(cos(angle).mul(radius), sin(angle).mul(radius), along(GAP, LENGTH)),
    rotation: vec3(0, 0, instance.mul(47).add(time.mul(140))),
    scene: n.image_plane_3d({
      width: 2.8,
      source: blob({ form: morph([2, 3, 6, 8, 4, 9, 5, 1], 30, 18), seed: 7, flow: 0.02 }),
    }),
  });
  const rings = n.instance_3d({
    count: 20,
    position: vec3(0, 0, along(4, 80)),
    rotation: vec3(0, 0, instance.mul(23).add(time.mul(-60))),
    scale: vec3(1, 1, 1).mul(kick(6).mul(0.35).add(1)),
    scene: n.image_plane_3d({ width: 13, source: halo() }),
  });
  return n.merge_3d({
    objects: [
      plates,
      rings,
      n.camera_3d({ position: [0, 0, 2], rotation: vec3(0, 0, time.mul(34)), fov: 72 }),
    ],
  });
};

export const tunnel: Shot = {
  name: "tunnel",
  beats: 10,
  build: () => view(tunnelScene(), { fog_density: 0.045 }),
};
