import {
  cos,
  frame,
  instance,
  key,
  keyframes,
  ease,
  nodes as n,
  noise,
  pow,
  sin,
  time,
  vec3,
} from "@lumiscia/lumen-shared";
import { halftone } from "../components/halftone.js";
import { heatOfDepth } from "../components/heat.js";
import { kick, pulses } from "../components/motion.js";
import { view } from "../components/scene.js";
import { BEAT } from "../theme.js";
import type { Shot } from "./shot.js";

const COUNT = 1100;

/** A shell of cubes on a sphere, breathing on the kick and scattering in noise. */
const shell = () => {
  const y = instance.add(0.5).div(COUNT).mul(-2).add(1);
  const ring = pow(y.mul(y).mul(-1).add(1), 0.5);
  const phi = instance.mul(2.399963);
  const radius = noise(1, instance.mul(0.05).add(time.mul(1.5)))
    .mul(0.6)
    .add(kick(4).mul(0.8))
    .add(2.1);
  return n.merge_3d({
    rotation: vec3(time.mul(24), time.mul(41), 0),
    objects: [
      n.instance_3d({
        count: COUNT,
        position: vec3(cos(phi).mul(ring), y, sin(phi).mul(ring)).mul(radius),
        rotation: vec3(instance.mul(13).add(time.mul(120)), instance.mul(7), 0),
        scene: n.shape_3d({ size: [0.17, 0.17, 0.17] }),
      }),
    ],
  });
};

/** The shell's depth printed as heat, in dots that grow and shrink on the beat. */
export const dots: Shot = {
  name: "dots",
  beats: 6,
  build: () =>
    halftone(
      heatOfDepth(
        view(n.merge_3d({ objects: [shell(), n.camera_3d({ position: [0, 0, 6.5] })] }), {
          output: "depth",
          depth_near: 3.6,
          depth_far: 9.5,
        }),
      ),
      {
        cell: keyframes(
          frame,
          ease.outExpo,
          key(0, 64),
          key(BEAT, 30),
          key(BEAT * 2, 14),
          key(BEAT * 3, 40),
          key(BEAT * 4, 10),
          key(BEAT * 5, 24),
        ),
        angle: sin(time.mul(0.9)).mul(0.5),
        gain: 1.25,
        mix: pulses([
          { at: BEAT * 2 - 4, length: 5, value: 1 },
          { at: BEAT * 4 - 3, length: 4, value: 1 },
          { at: BEAT * 6 - 10, length: 10, value: 1 },
        ]),
      },
    ),
};
