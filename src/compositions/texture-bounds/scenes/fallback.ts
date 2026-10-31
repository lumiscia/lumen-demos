import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { camera } from "../components/camera.js";

export function fallbackScene(composition: Composition) {
  const layers = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.ink }),
    text(composition, {
      content: "UNKNOWN BOUNDS",
      position: [91, 62],
      font_family: fonts.mono,
      font_size: 28,
      color: palette.paper,
    }),
    text(composition, {
      content: "Keep it safe.",
      position: [82, 123],
      font_family: fonts.serif,
      font_size: 210,
      color: palette.paper,
    }),
    rectangle(composition, {
      position: [90, 390],
      width: 1740,
      height: 510,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: palette.orange,
      stroke_width: 4,
    }),
    text(composition, {
      content: "Aa",
      position: "=vec2(500 + 260 * sin((time - 10.2) * 1.4), 420 + 38 * sin(time * 2.2))",
      font_family: fonts.serif,
      font_size: 310,
      color: palette.orange,
      rotation: "=8 * sin(time * 1.7)",
      anchor: [150, 170],
      motion_blur: 180,
    }),
    rectangle(composition, {
      geometry_kind: "ellipse",
      position: "=vec2(1330 + 170 * sin(time * 1.2), 523 + 55 * cos(time * 1.8))",
      width: 230,
      height: 230,
      fill_paint: {
        type: "linear",
        spread: "repeat",
        end: [0.07, 0.07],
        stops: [
          [0, palette.paper],
          [0.55, palette.paper],
          [0.56, palette.ink],
          [1, palette.ink],
        ],
      },
      motion_blur: 180,
    }),
    text(composition, {
      content: "FULL-CANVAS FALLBACK",
      position: [91, 956],
      font_family: fonts.mono,
      font_size: 28,
      color: palette.paper,
    }),
  ];
  const scale = "1 + tween(0, 0.04, 306, 84, 'linear')";
  return camera(composition, layers, {
    scale_x: `=${scale}` as const,
    scale_y: `=${scale}` as const,
    translate_x: "=-tween(0, 22, 306, 84, 'linear')",
  });
}
