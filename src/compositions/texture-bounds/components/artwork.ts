import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";

export function artwork(composition: Composition): CompositionNode[] {
  return [
    rectangle(composition, {
      width: 238,
      height: 238,
      anchor: [119, 119],
      position:
        "=vec2(279 + 48 * sin(time * 2.1) + tween(40, 0, 4, 28, 'out_cubic'), 548 + 32 * cos(time * 1.7) + tween(40, 0, 4, 28, 'out_cubic'))",
      rotation: "=18 * sin(time * 1.5) + tween(-80, 0, 4, 28, 'out_cubic')",
      scale: "=vec2(tween(0.05, 1, 4, 28, 'out_back'), tween(0.05, 1, 4, 28, 'out_back'))",
      fill_paint: {
        type: "linear",
        spread: "repeat",
        start: [0, 0],
        end: [0.07, 0.07],
        stops: [
          [0, palette.orange],
          [0.53, palette.orange],
          [0.54, palette.ink],
          [1, palette.ink],
        ],
      },
      motion_blur: 180,
    }),
    text(composition, {
      content: "Ag",
      font_family: fonts.serif,
      font_size: 256,
      color: palette.ink,
      anchor: [135, 145],
      position:
        "=vec2(806 + 44 * sin(time * 1.8 + 1) + tween(55, 0, 9, 28, 'out_cubic'), 452 + 32 * cos(time * 2.1) + tween(60, 0, 9, 28, 'out_cubic'))",
      rotation: "=11 * sin(time * 1.6 + 1) + tween(70, 0, 9, 28, 'out_cubic')",
      scale: "=vec2(tween(0.05, 1, 9, 28, 'out_cubic'), tween(0.05, 1, 9, 28, 'out_cubic'))",
      motion_blur: 180,
    }),
    rectangle(composition, {
      geometry_kind: "ellipse",
      width: 262,
      height: 262,
      anchor: [131, 131],
      position:
        "=vec2(1400 + 48 * sin(time * 1.9 + 2) + tween(-40, 0, 14, 28, 'out_cubic'), 540 + 32 * cos(time * 1.6))",
      scale:
        "=vec2((1.0 + 0.13 * sin(time * 2)) * tween(0.05, 1, 14, 28, 'out_back'), (1.0 - 0.13 * sin(time * 2)) * tween(0.05, 1, 14, 28, 'out_back'))",
      rotation: "=time * 34",
      fill_paint: {
        type: "linear",
        spread: "repeat",
        start: [0, 0],
        end: [0.055, 0],
        stops: [
          [0, palette.blue],
          [0.6, palette.blue],
          [0.61, palette.paper],
          [1, palette.paper],
        ],
      },
      motion_blur: 180,
    }),
  ];
}
