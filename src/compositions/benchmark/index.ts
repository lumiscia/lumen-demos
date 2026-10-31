import { video } from "../../../benchmarks/workload/index.js";
import type { DemoDefinition } from "../../shared/demo.js";
import { createScene, finish } from "../../shared/graph/scene.js";
import { workloadLayers } from "./scenes/layers.js";

export default {
  id: "benchmark",
  title: "Field notes / motion study",
  description:
    "Staggered panels unfold and cards eject from openings in a shared cross-renderer workload.",
  durationSeconds: video.seconds,
  fps: video.fps,
  width: video.width,
  height: video.height,
  posterFrame: 36,
  create() {
    const composition = createScene(
      "Field notes / cross-renderer benchmark",
      video.seconds,
      video.fps,
    );
    return finish(composition, workloadLayers(composition));
  },
} satisfies DemoDefinition;
