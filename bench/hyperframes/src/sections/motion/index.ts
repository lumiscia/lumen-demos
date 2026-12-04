import { layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import { layerStyle } from "@lumen-demos/bench-workload/sections/motion/css";
import { escapeHtml } from "../../section.js";
import type { HyperframesSection } from "../../section.js";

const css = (name: string) => name.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`);

export const motion: HyperframesSection = {
  body: () =>
    layers
      .map((layer, index) => {
        const style = Object.entries(layerStyle(layer, 0))
          .map(
            ([name, value]) =>
              `${css(name)}:${typeof value === "number" && !["opacity", "fontWeight", "lineHeight"].includes(name) ? `${value}px` : value}`,
          )
          .join(";");
        return `<div id="${layer.id}" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="${index}" style="${escapeHtml(style)}">${layer.kind === "text" ? escapeHtml(layer.content) : ""}</div>`;
      })
      .join("\n"),
  runtime: new URL("./runtime.ts", import.meta.url),
};
