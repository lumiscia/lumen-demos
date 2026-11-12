import {
  cos,
  floor,
  frame,
  hypot,
  instance,
  mod,
  nodes as n,
  sin,
  time,
  vec3,
} from "@lumiscia/lumen-shared";
import { heat } from "../components/heat.js";
import { kick } from "../components/motion.js";
import { view } from "../components/scene.js";
import { LIGHTS } from "../theme.js";
import type { Shot } from "./shot.js";

const SIDE = 30;
const STEP = 0.4;

const columns = () => {
  const x = mod(instance, SIDE)
    .sub((SIDE - 1) / 2)
    .mul(STEP);
  const z = floor(instance.div(SIDE))
    .sub((SIDE - 1) / 2)
    .mul(STEP);
  const wave = sin(hypot(x, z).mul(2.2).sub(time.mul(6)))
    .mul(0.5)
    .add(0.5);
  return n.instance_3d({
    count: SIDE * SIDE,
    position: vec3(x, 0, z),
    scale: vec3(1, wave.mul(kick(3).mul(2.2).add(1.4)).add(0.12), 1),
    scene: n.shape_3d({ size: [0.34, 1, 0.34], color: "#3a3d66", metallic: 0.7, roughness: 0.3 }),
  });
};

const orbiting = (color: `#${string}`, phase: number) =>
  n.light_3d({
    light: "point",
    color,
    intensity: 120,
    position: vec3(
      cos(time.mul(1.4).add(phase)).mul(3.5),
      0.9,
      sin(time.mul(1.4).add(phase)).mul(3.5),
    ),
  });

/** A field of metal columns rippling out from the centre, falling into light at the horizon. */
export const lattice: Shot = {
  name: "lattice",
  beats: 8,
  build: () => {
    const scene = n.merge_3d({
      objects: [
        columns(),
        orbiting(LIGHTS.magenta, 0),
        orbiting(LIGHTS.blue, 2.1),
        orbiting(LIGHTS.orange, 4.2),
        n.light_3d({ light: "directional", intensity: 0.6, rotation: [-60, 20, 0] }),
        n.camera_3d({
          position: vec3(
            cos(time.mul(0.7)).mul(6.5),
            sin(time.mul(1.1)).mul(1.2).add(4.2),
            sin(time.mul(0.7)).mul(6.5),
          ),
          look_at: true,
          target: [0, -0.4, 0],
          fov: 52,
        }),
      ],
    });
    return n.merge({
      base: view(scene),
      overlay: heat({ seed: 21, scale: 420, evolution: frame.mul(0.015) }),
      mask: view(scene, { output: "depth", depth_near: 8, depth_far: 18 }),
      mask_mode: "luma",
    });
  },
};
