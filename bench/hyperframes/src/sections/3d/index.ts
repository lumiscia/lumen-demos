import { spec } from "@lumen-demos/bench-workload/sections/3d";
import type { HyperframesSection } from "../../section.js";

export const threeD: HyperframesSection = {
  css: () => `#stage{position:absolute;inset:0;width:${spec.width}px;height:${spec.height}px;}`,
  // `hyperframes lint` reads external scripts only up to 1 MB, and the runtime bundles three.js, so
  // the registry it looks for is created inline; runtime.js registers the timeline in it.
  body: () =>
    `<canvas id="stage" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="0" width="${spec.width}" height="${spec.height}"></canvas><script>window.__timelines = window.__timelines || {};</script>`,
  runtime: new URL("./runtime.ts", import.meta.url),
};
