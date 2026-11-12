import { nodes as n } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, point } from "../../lib/num.js";
import { allocations, unknown } from "../lib/envelope.js";
import type { Allocation } from "../lib/envelope.js";
import { beats } from "../timing.js";

const box = (allocation: Allocation, inset = 0) => ({
  position: point(plus(allocation.left.expr, inset), plus(allocation.top.expr, inset)),
  width: plus(allocation.width.expr, -inset * 2),
  height: plus(allocation.height.expr, -inset * 2),
});

/** Solid allocations, used as the mask that cuts the remaining tiles. */
export function allocationMask() {
  return n.raster_multimerge({ layers: allocations.map((allocation) => rect(box(allocation))) });
}

/** A faint tint marks allocated texture once the allocations separate from the canvas. */
export function allocationTints() {
  return allocations.map((allocation, index) => {
    const separated = ramp(beats.contract + index * 0.12 + 0.8, 0.6).mul(0.1);
    // An unknown allocation spreads back to the frame, and its tint thins out as it goes.
    return rect({
      ...box(allocation),
      fill_paint: allocation.element.color,
      opacity:
        allocation.element.id === unknown
          ? separated.mul(ramp(beats.expand, beats.expandDuration).oneMinus())
          : separated,
    });
  });
}

/** Outlines drawn inside the allocation edge, starting exactly on the 1920×1080 canvas edge. */
export function allocationOutlines() {
  return allocations.map((allocation) =>
    rect({
      ...box(allocation, 2),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: allocation.element.color,
      stroke_width: 4,
    }),
  );
}
