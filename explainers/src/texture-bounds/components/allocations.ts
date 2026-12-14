import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { plus } from "../../lib/num.js";
import { unknown } from "../lib/elements.js";
import { allocations } from "../lib/envelope.js";
import type { Allocation } from "../lib/envelope.js";
import { beats } from "../timing.js";

function box(allocation: Allocation, inset = 0) {
  return {
    position: e.vec2(plus(allocation.left.expr, inset), plus(allocation.top.expr, inset)),
    width: plus(allocation.width.expr, -inset * 2),
    height: plus(allocation.height.expr, -inset * 2),
  };
}

/** The live allocations as one solid drawing, to cut the tiles that stay. */
export function allocationMask(): Drawing {
  return n.merge_2d({
    drawings: allocations.map((allocation) => rect(box(allocation), { fill: "#ffffff" })),
  });
}

/** A faint tint marks allocated texture once the allocations separate from the frame. */
export function allocationTints(): Drawing[] {
  return allocations.map((allocation, index) => {
    const separated = ramp(beats.contract + index * 0.12 + 0.8, 0.6).mul(0.1);
    // An unknown allocation spreads back to the frame, and its tint thins out as it goes.
    const opacity =
      allocation.element.id === unknown
        ? separated.mul(ramp(beats.expand, beats.expandDuration).oneMinus())
        : separated;
    return rect(box(allocation), { fill: allocation.element.color, opacity });
  });
}

/** Outlines drawn inside the allocation edge, so a full-frame one sits exactly on the frame edge. */
export function allocationOutlines(): Drawing[] {
  return allocations.map((allocation) =>
    rect(box(allocation, 2), { stroke: allocation.element.color, width: 4 }),
  );
}
