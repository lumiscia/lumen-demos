import { createElement, useEffect, useState } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { fontAssets, layers, video } from "@lumen-demos/bench-workload";
import { fontCss, layerStyle } from "@lumen-demos/bench-workload/css";

export function Workload() {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("Load the identical bundled font files"));
  useEffect(() => {
    Promise.all(fontAssets.map((font) => document.fonts.load(`400 32px '${font.family}'`)))
      .then(() => document.fonts.load("600 128px 'Geist'"))
      .then(() => continueRender(handle))
      .catch((error: unknown) => {
        cancelRender(error);
      });
  }, [handle]);
  return createElement(
    AbsoluteFill,
    { style: { overflow: "hidden", backgroundColor: "#f2efe8" } },
    createElement(
      "style",
      null,
      fontCss((file) => staticFile(file)),
    ),
    ...layers.map((layer) =>
      createElement(
        "div",
        { key: layer.id, style: layerStyle(layer, frame / video.fps) },
        layer.kind === "text" ? layer.content : undefined,
      ),
    ),
  );
}
