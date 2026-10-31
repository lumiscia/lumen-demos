import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { camera } from "./camera.js";

export function planSheet(composition: Composition, index: number) {
  const x = 88 + index * 590;
  const y = 410;
  const layers = [
    rectangle(composition, {
      position: [x, y],
      width: 510,
      height: 530,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 3,
    }),
    text(composition, {
      content: `PLAN ${String.fromCharCode(65 + index)}`,
      position: [x + 26, y + 24],
      font_family: fonts.mono,
      font_size: 30,
      color: palette.ink,
    }),
    rectangle(composition, {
      position: [x, y + 87],
      width: 510,
      height: 3,
      fill_paint: palette.ink,
    }),
    ...["SHAPE", "TEXT"].flatMap((name, slot) => {
      const sy = y + 125 + slot * 158;
      return [
        rectangle(composition, {
          position: [x + 27, sy],
          width: 456,
          height: 130,
          fill_paint: slot === 0 ? palette.orange : palette.ink,
        }),
        text(composition, {
          content: name,
          position: [x + 52, sy + 29],
          font_size: 56,
          font_weight: 600,
          color: slot === 0 ? palette.ink : palette.paper,
        }),
        rectangle(composition, {
          position:
            `=vec2(${x + 27} + 428 * fract(time * 1.6 + ${index * 0.21 + slot * 0.4}), ${sy + 117})` as const,
          width: 28,
          height: 8,
          fill_paint: slot === 0 ? palette.paper : palette.orange,
          motion_blur: 180,
        }),
      ];
    }),
    text(composition, {
      content: "COMPILE",
      position: [x + 26, y + 444],
      font_family: fonts.mono,
      font_size: 38,
      color: palette.ink,
    }),
  ];
  return camera(composition, layers, {
    pivot_x: x + 255,
    pivot_y: y + 265,
    scale_x: `=tween(0.5, 1, ${index * 5}, 27, 'out_cubic')` as const,
    scale_y: `=tween(0.5, 1, ${index * 5}, 27, 'out_cubic')` as const,
    translate_x:
      `=tween(${590 * (1 - index)}, 0, ${index * 5}, 27, 'out_cubic') + 10 * sin(time * 1.7 + ${index})` as const,
    translate_y:
      `=tween(170, ${14 * (index - 1)}, ${index * 5}, 27, 'out_cubic') + 18 * sin(time * 2 + ${index * 1.2})` as const,
    rotate:
      `=tween(${(index - 1) * 38}, ${(index - 1) * 1.4}, ${index * 5}, 27, 'out_cubic')` as const,
  });
}
