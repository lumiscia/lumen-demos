import type { Composition, HexColor } from "@lumiscia/lumen-shared";
import { between, expression } from "../../src/shared/motion/tween.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { flight, type FlightPose } from "../type/flight.js";

/** One stretch of the full stop's journey; poses are centre points. */
export interface Leg {
  readonly poses: readonly FlightPose[];
  /** Absolute point the leg rotates and scales around; defaults to the dot's centre. */
  readonly pivot?: readonly [number, number];
}

/** A single dot that travels the whole film, split into legs so each can pivot differently. */
export function fullStop(
  composition: Composition,
  legs: readonly Leg[],
  radius: number,
  color: HexColor,
) {
  return legs.map(({ poses, pivot }, index) => {
    const first = poses[0];
    const last = poses[poses.length - 1];
    if (!first || !last) throw new Error("A full stop leg needs poses.");
    const corner = poses.map(([frame, x, y, scale, rotation]) => [
      frame,
      x - radius,
      y - radius,
      scale,
      rotation,
    ]) as FlightPose[];
    const final = index === legs.length - 1;
    return rectangle(composition, {
      geometry_kind: "ellipse",
      width: radius * 2,
      height: radius * 2,
      anchor: pivot
        ? [pivot[0] - first[1] + radius, pivot[1] - first[2] + radius]
        : [radius, radius],
      ...flight(corner),
      fill_paint: color,
      opacity: expression(between(first[0], final ? last[0] + 1 : last[0])),
      motion_blur: 180,
    });
  });
}
