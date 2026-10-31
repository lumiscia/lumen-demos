import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { camera } from "../components/camera.js";
import { planSheet } from "../components/plan-sheet.js";

export function repeatedScene(composition: Composition) {
  const layers = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    text(composition, {
      content: "LUMEN / BEFORE / NEW PLANS",
      position: [88, 58],
      font_family: fonts.mono,
      font_size: 28,
      color: palette.ink,
    }),
    text(composition, {
      content: "Again.",
      position: [80, 132],
      font_size: 174,
      font_weight: 600,
      letter_spacing: -8,
      color: palette.ink,
      motion_blur: 180,
    }),
    text(composition, {
      content: "Again.",
      position: [695, 137],
      font_family: fonts.serif,
      font_size: 192,
      color: palette.orange,
      motion_blur: 180,
    }),
    text(composition, {
      content: "Again.",
      position: [1260, 132],
      font_size: 174,
      font_weight: 600,
      letter_spacing: -8,
      color: palette.ink,
      motion_blur: 180,
    }),
    ...[0, 1, 2].map((index) => planSheet(composition, index)),
  ];
  const scale = "1 + tween(0, 0.035, 33, 60, 'linear')";
  return camera(composition, layers, {
    scale_x: `=${scale}` as const,
    scale_y: `=${scale}` as const,
  });
}
