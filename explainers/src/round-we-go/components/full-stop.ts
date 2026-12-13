import type { HexColor } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { ellipse, type Drawing } from "../../lib/draw.js";
import { flight, type Pose } from "../lib/pose.js";

/** One stretch of the full stop's journey; poses are centre points. */
export interface Leg {
  readonly poses: readonly Pose[];
  /** Point the leg rotates and scales around; defaults to the dot's centre. */
  readonly pivot?: readonly [number, number];
}

/** A single dot that travels the whole film, split into legs so each can pivot differently. */
export function fullStop(legs: readonly Leg[], radius: number, color: HexColor): Drawing[] {
  return legs.map(({ poses, pivot }, index) => {
    const first = poses[0];
    const last = poses[poses.length - 1];
    if (!first || !last) throw new Error("A full stop leg needs poses.");
    const corners = poses.map(([frame, x, y, scale, rotation]): Pose => [
      frame,
      x - radius,
      y - radius,
      scale,
      rotation,
    ]);
    const final = index === legs.length - 1;
    return ellipse(
      {
        width: radius * 2,
        height: radius * 2,
        anchor: pivot
          ? [pivot[0] - first[1] + radius, pivot[1] - first[2] + radius]
          : [radius, radius],
        ...flight(corners),
      },
      { fill: color, opacity: between(first[0], final ? last[0] + 1 : last[0]) },
    );
  });
}
