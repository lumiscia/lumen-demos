import { roundedRadius, shapes, size, spec } from "@lumen-demos/bench-workload/sections/scale";
import type { HyperframesSection } from "../../section.js";

export const scale: HyperframesSection = {
  css: () =>
    [
      `#scale-scene{position:absolute;inset:0;}`,
      `.shape{position:absolute;left:${-size / 2}px;top:${-size / 2}px;width:${size}px;height:${size}px;}`,
      `.rounded{border-radius:${roundedRadius}px;}`,
      `.ellipse{border-radius:50%;}`,
    ].join("\n"),
  body: () =>
    `<div id="scale-scene" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="0">` +
    shapes.map((shape) => `<div class="shape ${shape.kind}"></div>`).join("") +
    `</div>`,
  runtime: new URL("./runtime.ts", import.meta.url),
};
