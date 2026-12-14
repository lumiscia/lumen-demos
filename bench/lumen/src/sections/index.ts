import type { Composition } from "@lumiscia/lumen-shared";
import type { SectionId } from "@lumen-demos/bench-workload";
import { create as threeD } from "./3d.js";
import { create as effects } from "./effects.js";
import { create as motion } from "./motion.js";
import { create as scale } from "./scale.js";
import { create as startup } from "./startup.js";
import { create as type } from "./type.js";
import { create as video } from "./video.js";

export const sections: Readonly<Record<SectionId, () => Composition>> = {
  motion,
  video,
  effects,
  type,
  scale,
  "3d": threeD,
  startup,
};
