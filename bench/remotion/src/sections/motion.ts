import { createElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import { layerStyle } from "@lumen-demos/bench-workload/sections/motion/css";
import { Fonts } from "../fonts.js";

export function Motion() {
  const frame = useCurrentFrame();
  return createElement(
    AbsoluteFill,
    { style: { overflow: "hidden", backgroundColor: "#f2efe8" } },
    createElement(Fonts),
    ...layers.map((layer) =>
      createElement(
        "div",
        { key: layer.id, style: layerStyle(layer, frame / spec.fps) },
        layer.kind === "text" ? layer.content : undefined,
      ),
    ),
  );
}
