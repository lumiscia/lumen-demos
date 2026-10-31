import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { palette } from "../../../shared/design/palette.js";
import { move, product, sum, vector } from "../clock.js";

export function reveal(
  composition: Composition,
  scene: CompositionNode,
  start: number,
  center: readonly [number, number],
): CompositionNode {
  const size = move(1, 4000, start, start + 0.6, "out_expo");
  const half = product(size, 0.5);
  const aperture = composition.addNode({
    type: "shape",
    params: {
      geometry_kind: "rectangle",
      width: size,
      height: size,
      position: vector(sum(center[0], product(-1, half)), sum(center[1], product(-1, half))),
      anchor: vector(half, half),
      rotation: move(-12, 0, start, start + 0.6, "out_cubic"),
      fill_paint: palette.paper,
      motion_blur: 180,
    },
  });
  const transparent = composition.addNode({
    type: "shape",
    params: { width: 1, height: 1, opacity: 0 },
  });
  const masked = composition.addNode({ type: "merge", params: { mask_mode: "alpha" } });
  composition.connect(transparent, masked, { toPort: "base" });
  composition.connect(scene, masked, { toPort: "overlay" });
  composition.connect(aperture, masked, { toPort: "mask" });
  return masked;
}
