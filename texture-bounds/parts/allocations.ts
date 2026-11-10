import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { composite, rectangle } from "../../src/shared/graph/scene.js";
import { beats } from "../motion/beats.js";
import { allocations, unknown } from "../motion/envelope.js";
import type { Allocation } from "../motion/envelope.js";

const box = (allocation: Allocation, inset = 0) => ({
  position: `=vec2(${allocation.left.expr} + ${inset}, ${allocation.top.expr} + ${inset})` as const,
  width: `=${allocation.width.expr} - ${inset * 2}` as const,
  height: `=${allocation.height.expr} - ${inset * 2}` as const,
});

/** Solid allocations, used as the mask that cuts the remaining tiles. */
export function allocationMask(composition: Composition): CompositionNode {
  return composite(
    composition,
    allocations.map((allocation) => rectangle(composition, box(allocation))),
  );
}

/** A faint tint marks allocated texture once the allocations separate from the canvas. */
export function allocationTints(composition: Composition): CompositionNode[] {
  return allocations.map((allocation, index) =>
    rectangle(composition, {
      ...box(allocation),
      fill_paint: allocation.element.color,
      // Tint only once separated; an unknown allocation spreads to the frame and its tint thins out.
      opacity:
        `=0.1 * clamp((time - ${beats.contract + index * 0.12 + 0.8}) / 0.6, 0, 1) * (1 - ${allocation.element.id === unknown ? `clamp((time - ${beats.expand}) / ${beats.expandDuration}, 0, 1)` : "0"})` as const,
    }),
  );
}

/** Outlines drawn inside the allocation edge, starting exactly on the 1920×1080 canvas edge. */
export function allocationOutlines(composition: Composition): CompositionNode[] {
  return allocations.map((allocation) =>
    rectangle(composition, {
      ...box(allocation, 2),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: allocation.element.color,
      stroke_width: 4,
    }),
  );
}
