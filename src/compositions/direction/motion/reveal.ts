import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";

export function reveal(
  composition: Composition,
  base: CompositionNode,
  overlay: CompositionNode,
  mask: CompositionNode,
) {
  const merge = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  composition.connect(base, merge, { toPort: "base" });
  composition.connect(overlay, merge, { toPort: "overlay" });
  composition.connect(mask, merge, { toPort: "mask" });
  return merge;
}
