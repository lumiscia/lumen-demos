import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { palette } from "../../../shared/design/palette.js";
import { rectangle } from "../../../shared/graph/scene.js";
import { contract } from "../timing.js";

interface Allocation {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: `#${string}`;
}

const domains: readonly Allocation[] = [
  { x: 185, y: 440, width: 430, height: 390, color: palette.orange },
  { x: 715, y: 398, width: 470, height: 440, color: palette.ink },
  { x: 1300, y: 430, width: 475, height: 410, color: palette.blue },
];

export function allocations(composition: Composition): CompositionNode[] {
  // These are explanatory timeline envelopes, deliberately wider than the moving silhouettes.
  return domains.map((domain, index) => {
    const inset = index * 7;
    const x = 88 + inset;
    const y = 343 + inset;
    const width = 1744 - inset * 2;
    const height = 567 - inset * 2;
    return rectangle(composition, {
      position:
        `=vec2(${x} + ${domain.x - x} * (${contract}), ${y} + ${domain.y - y} * (${contract}))` as const,
      width: `=${width} + ${domain.width - width} * (${contract})` as const,
      height: `=${height} + ${domain.height - height} * (${contract})` as const,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: domain.color,
      stroke_width: 3,
      motion_blur: 180,
    });
  });
}
