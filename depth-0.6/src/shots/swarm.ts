import {
  cos,
  floor,
  frame,
  instance,
  nodes as n,
  random,
  sin,
  time,
  vec3,
} from "@lumiscia/lumen-shared";
import { heatOfDepth } from "../components/heat.js";
import { kick } from "../components/motion.js";
import { view } from "../components/scene.js";
import { LIGHTS } from "../theme.js";
import type { Shot } from "./shot.js";

const COUNT = 3200;

/** A vortex of cubes, the inner ones orbiting faster, flung outward on every kick. */
const vortex = () => {
  const r = random(instance).mul(3.6).add(0.35).mul(kick(3).mul(0.45).add(1));
  const angle = instance.mul(2.399963).add(time.mul(2.6).div(r.add(0.3)));
  const lift = random(2, instance)
    .sub(0.5)
    .mul(0.7)
    .add(sin(r.mul(3).sub(time.mul(4))).mul(0.35));
  return n.instance_3d({
    count: COUNT,
    position: vec3(cos(angle).mul(r), lift, sin(angle).mul(r)),
    rotation: vec3(instance.mul(17).add(time.mul(200)), instance.mul(11), 0),
    scene: n.shape_3d({
      size: [0.07, 0.07, 0.07],
      color: "#d9dcff",
      metallic: 0.6,
      roughness: 0.3,
    }),
  });
};

/** The same vortex lit, as normals and as depth, flipping between them at random. */
export const swarm: Shot = {
  name: "swarm",
  beats: 6,
  build: () => {
    const scene = n.merge_3d({
      objects: [
        vortex(),
        n.light_3d({ light: "point", color: LIGHTS.magenta, intensity: 30, position: [0, 0.4, 0] }),
        n.light_3d({ light: "point", color: LIGHTS.blue, intensity: 40, position: [3, 2, 2] }),
        n.camera_3d({
          position: vec3(
            sin(time.mul(0.6)).mul(5.6),
            cos(time.mul(0.9)).mul(1.5).add(2.6),
            cos(time.mul(0.6)).mul(5.6),
          ),
          look_at: true,
          fov: 50,
        }),
      ],
    });
    return n.switch({
      selected_layer: floor(random(5, floor(frame.div(5))).mul(2.99)),
      layers: [
        view(scene),
        view(scene, { output: "normal" }),
        heatOfDepth(view(scene, { output: "depth", depth_near: 3, depth_far: 9 })),
      ],
    });
  },
};
