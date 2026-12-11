import { layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import { layerStyle } from "@lumen-demos/bench-workload/sections/motion/css";
import { declarations, escapeHtml, timed } from "../../html.js";
import type { HyperframesSection } from "../../section.js";

export const motion: HyperframesSection = {
  body: () =>
    layers
      .map((layer) =>
        timed(layer.id, spec.seconds, {
          content: layer.kind === "text" ? escapeHtml(layer.content) : "",
          style: declarations(layerStyle(layer, 0)),
        }),
      )
      .join("\n"),
  runtime: new URL("./runtime.ts", import.meta.url),
};
