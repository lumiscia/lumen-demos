import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { camera } from "../components/camera.js";
import { retainedPrograms } from "../components/retained-programs.js";

export function sharedScene(composition: Composition) {
  const layers = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.orange }),
    text(composition, {
      content: "AFTER / SHARED ACROSS PLANS",
      position: [88, 58],
      font_family: fonts.mono,
      font_size: 28,
      color: palette.ink,
    }),
    text(composition, {
      content: "Compile once.",
      position: [80, 116],
      font_family: fonts.serif,
      font_size: 192,
      color: palette.ink,
      motion_blur: 180,
    }),
    text(composition, {
      content: "Keep moving.",
      position: [1110, 206],
      font_size: 88,
      font_weight: 600,
      letter_spacing: -4,
      color: palette.ink,
      motion_blur: 180,
    }),
    ...retainedPrograms(composition),
  ];
  const scale = "1 + tween(0, 0.035, 117, 132, 'linear')";
  return camera(composition, layers, {
    scale_x: `=${scale}` as const,
    scale_y: `=${scale}` as const,
  });
}
