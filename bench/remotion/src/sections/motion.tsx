import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors, layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import { layerStyle } from "@lumen-demos/bench-workload/sections/motion/css";
import { Fonts } from "../fonts.js";

export function Motion() {
  const seconds = useCurrentFrame() / spec.fps;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: colors.paper }}>
      <Fonts />
      {layers.map((layer) => (
        <div key={layer.id} style={layerStyle(layer, seconds)}>
          {layer.kind === "text" ? layer.content : undefined}
        </div>
      ))}
    </AbsoluteFill>
  );
}
