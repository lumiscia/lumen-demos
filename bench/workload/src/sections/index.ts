import type { SectionId, SectionSpec } from "../section.js";
import { spec as threeD } from "./3d/index.js";
import { spec as effects } from "./effects/index.js";
import { spec as motion } from "./motion/index.js";
import { spec as scale } from "./scale/index.js";
import { spec as startup } from "./startup/index.js";
import { spec as type } from "./type/index.js";
import { spec as video } from "./video/index.js";

export const sections: Readonly<Record<SectionId, SectionSpec>> = {
  motion,
  video,
  effects,
  type,
  scale,
  "3d": threeD,
  startup,
};
