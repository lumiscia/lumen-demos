import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { video } from "@lumen-demos/bench-workload";
import { Composition, nodes as n } from "@lumiscia/lumen-shared";
import { workloadLayers } from "./layers.js";

export default {
  id: "bench-lumen",
  title: "Field notes / motion study",
  description:
    "Colour fields peel in and knock cards loose; new cards eject from a slot and punch chips into a running tally, in one shared cross-renderer workload.",
  fonts,
  create: () =>
    new Composition({
      metadata: { name: "Field notes / cross-renderer benchmark" },
      renderSettings: { width: 1920, height: 1080 },
      timeline: { fps: video.fps, durationSeconds: video.seconds },
    }).addOutput(n.raster_multimerge({ layers: workloadLayers() })),
} satisfies Demo;
