import type { SectionId } from "@lumen-demos/bench-workload";
import type { HyperframesSection } from "../section.js";
import { threeD } from "./3d/index.js";
import { effects } from "./effects/index.js";
import { motion } from "./motion/index.js";
import { scale } from "./scale/index.js";
import { startupSection } from "./startup/index.js";
import { type } from "./type/index.js";
import { video } from "./video/index.js";

export const sections: Readonly<Record<SectionId, HyperframesSection>> = {
  motion,
  video,
  effects,
  type,
  scale,
  "3d": threeD,
  startup: startupSection,
};
