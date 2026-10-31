import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { rectangle } from "../../../shared/graph/scene.js";

export function reveal(
  composition: Composition,
  base: CompositionNode,
  overlay: CompositionNode,
  start: number,
  duration: number,
) {
  const aperture = rectangle(composition, {
    width: 2400,
    height: 2400,
    position: [-240, -660],
    anchor: [1200, 1200],
    rotation: -18,
    scale: `=vec2(tween(0, 1.3, ${start}, ${duration}, 'in_out_cubic'), 1)` as const,
    motion_blur: 180,
  });
  const merge = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  composition.connect(base, merge, { toPort: "base" });
  composition.connect(overlay, merge, { toPort: "overlay" });
  composition.connect(aperture, merge, { toPort: "mask" });
  return merge;
}
