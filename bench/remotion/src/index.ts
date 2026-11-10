import { createElement } from "react";
import { Composition, registerRoot } from "remotion";
import { video } from "@lumen-demos/bench-workload";
import { Workload } from "./workload.js";

registerRoot(() =>
  createElement(Composition, {
    id: "benchmark",
    component: Workload,
    width: video.width,
    height: video.height,
    fps: video.fps,
    durationInFrames: video.frames,
  }),
);
