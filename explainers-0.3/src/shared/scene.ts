import type { Composition, CompositionNode, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "./palette.js";

export function text(composition: Composition, params: NodeInput<"text">["params"]) {
  return composition.addNode({
    type: "text",
    params: { font_family: fonts.sans, font_size: 64, color: palette.paper, ...params },
  });
}

export function rectangle(composition: Composition, params: NodeInput<"shape">["params"]) {
  return composition.addNode({
    type: "shape",
    params: { geometry_kind: "rectangle", fill_paint: palette.paper, ...params },
  });
}

export function composite(composition: Composition, layers: readonly CompositionNode[]) {
  const merge = composition.addNode({ type: "raster_multimerge" });
  for (const layer of layers) composition.connect(layer, merge, { toPort: "layers" });
  return merge;
}
