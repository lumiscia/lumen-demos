import { video } from "../../benchmarks/workload/index.js";
import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { createScene, finish } from "./shared/scene.js";
import { workloadLayers } from "./scenes/layers.js";

export default {
  id: "benchmark",
  title: "Field notes / motion study",
  description:
    "Colour fields peel in and knock cards loose; new cards eject from a slot and punch chips into a running tally, in one shared cross-renderer workload.",
  fonts,
  create() {
    const composition = createScene(
      "Field notes / cross-renderer benchmark",
      video.seconds,
      video.fps,
    );
    return finish(composition, workloadLayers(composition));
  },
} satisfies Demo;
