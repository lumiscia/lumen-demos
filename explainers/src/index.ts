import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createReel } from "./reel.js";

export default {
  id: "explainers",
  title: "Explainer reel",
  description:
    "Five short films about Lumen, cut together: kinetic type, a walk through the render graph, texture bounds, the shader cache and a closing motion study.",
  fonts,
  create: createReel,
} satisfies Demo;
