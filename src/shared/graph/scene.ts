import { Composition } from "@lumiscia/lumen-shared";
import type { CompositionNode, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../design/palette.js";

export function createScene(name: string, durationSeconds: number, fps = 30): Composition {
  return new Composition({
    metadata: { name },
    renderSettings: { width: 1920, height: 1080, background_color: [11, 11, 11, 255] },
    timeline: { fps, durationSeconds },
  });
}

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

export function finish(composition: Composition, layers: readonly CompositionNode[]): Composition {
  const output = composition.addNode({ type: "media_output" });
  composition.connect(composite(composition, layers), output, { toPort: "source" });
  return composition;
}
