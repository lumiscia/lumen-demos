import type { ComponentType } from "react";
import type { SectionId } from "@lumen-demos/bench-workload";
import { ThreeD } from "./3d.js";
import { Effects } from "./effects.js";
import { Motion } from "./motion.js";
import { Scale } from "./scale.js";
import { Startup } from "./startup.js";
import { Type } from "./type.js";
import { Video } from "./video.js";

export const sections: Readonly<Record<SectionId, ComponentType>> = {
  motion: Motion,
  video: Video,
  effects: Effects,
  type: Type,
  scale: Scale,
  "3d": ThreeD,
  startup: Startup,
};
