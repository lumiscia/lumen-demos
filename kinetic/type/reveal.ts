import type { Composition, CompositionNode, NodeInput } from "@lumiscia/lumen-shared";
import { composite, rectangle } from "../../src/shared/graph/scene.js";

type ShapeParams = NonNullable<NodeInput<"shape">["params"]>;

export function reveal(
  composition: Composition,
  words: readonly CompositionNode[],
  aperture: ShapeParams,
) {
  const empty = rectangle(composition, {
    width: 1920,
    height: 1080,
    fill_paint: [0, 0, 0, 0],
  });
  const mask = rectangle(composition, {
    ...aperture,
    fill_paint: "#ffffff",
    motion_blur: 180,
  });
  const result = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  composition.connect(empty, result, { toPort: "base" });
  composition.connect(composite(composition, words), result, { toPort: "overlay" });
  composition.connect(mask, result, { toPort: "mask" });
  return result;
}
