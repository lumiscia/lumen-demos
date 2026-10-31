import type { Composition, CompositionNode, NodeInput } from "@lumiscia/lumen-shared";
import { composite } from "../../../shared/graph/scene.js";

export function camera(
  composition: Composition,
  layers: readonly CompositionNode[],
  params: NodeInput<"transform">["params"],
) {
  const transform = composition.addNode({
    type: "transform",
    params: {
      custom_pivot: true,
      pivot_x: 960,
      pivot_y: 540,
      motion_blur: 180,
      ...params,
    },
  });
  composition.connect(composite(composition, layers), transform, { toPort: "source" });
  return transform;
}
