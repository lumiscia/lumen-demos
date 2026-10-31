import { video } from "../../../benchmarks/workload/index.js";
import type { DemoDefinition } from "../../shared/demo.js";
import { createScene, finish } from "../../shared/graph/scene.js";
import { workloadLayers } from "./scenes/layers.js";

export default {
  id: "benchmark",
  title: "Field notes / motion study",
  description:
    "Colour fields peel in and knock cards loose; new cards eject from a slot and punch chips into a running tally, in one shared cross-renderer workload.",
  durationSeconds: video.seconds,
  fps: video.fps,
  width: video.width,
  height: video.height,
  posterFrame: 69,
  create() {
    const composition = createScene(
      "Field notes / cross-renderer benchmark",
      video.seconds,
      video.fps,
    );
    return finish(composition, workloadLayers(composition));
  },
} satisfies DemoDefinition;
