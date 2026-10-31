import type { Composition, NodeInput } from "@lumiscia/lumen-shared";
import { rectangle } from "../../../shared/graph/scene.js";
import { visible } from "./flight.js";

type ShapeParams = NonNullable<NodeInput<"shape">["params"]>;

interface PanelEjection {
  readonly start: number;
  readonly end: number;
  readonly source: readonly [number, number];
  readonly angle: number;
  readonly paint: NonNullable<ShapeParams["fill_paint"]>;
}

export function panel(composition: Composition, params: ShapeParams) {
  return rectangle(composition, { ...params, motion_blur: 180 });
}

export function eject(composition: Composition, options: PanelEjection) {
  const { start, end, source, angle, paint } = options;
  return panel(composition, {
    width: 2600,
    height: 1800,
    anchor: [1300, 900],
    position:
      `=vec2(tween(${source[0]}, 960, ${start}, 30, 'out_expo') - 1300, tween(${source[1]}, 540, ${start}, 30, 'out_expo') - 900)` as const,
    scale:
      `=vec2(tween(0.018, 1, ${start}, 30, 'out_cubic'), tween(0.018, 1, ${start}, 30, 'out_cubic'))` as const,
    rotation: `=tween(${angle}, 0, ${start}, 28, 'out_cubic')` as const,
    fill_paint: paint,
    opacity: visible(start, end, 1),
  });
}
