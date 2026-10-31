import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { composite, rectangle } from "../../../shared/graph/scene.js";

export function reveal(
  composition: Composition,
  base: CompositionNode,
  overlay: CompositionNode,
  start: number,
  duration: number,
) {
  const shutters = [0, 1, 2].map((index) =>
    rectangle(composition, {
      position: [index * 640, -100],
      width: 640,
      height: 1280,
      anchor: [320, 640],
      scale: `=vec2(1, tween(0, 1, ${start + index * 3}, ${duration - 6}, 'out_cubic'))` as const,
      motion_blur: 180,
    }),
  );
  const merge = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  composition.connect(base, merge, { toPort: "base" });
  composition.connect(overlay, merge, { toPort: "overlay" });
  composition.connect(composite(composition, shutters), merge, { toPort: "mask" });
  return merge;
}
