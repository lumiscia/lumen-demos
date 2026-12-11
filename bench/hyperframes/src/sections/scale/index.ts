import { roundedRadius, shapes, size, spec } from "@lumen-demos/bench-workload/sections/scale";
import { timed } from "../../html.js";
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
    timed("scale-scene", spec.seconds, {
      content: shapes.map((shape) => `<div class="shape ${shape.kind}"></div>`).join(""),
    }),
  runtime: new URL("./runtime.ts", import.meta.url),
};
