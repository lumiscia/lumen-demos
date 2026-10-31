import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { composite, rectangle, text } from "../../../shared/graph/scene.js";
import { move } from "../motion/easing.js";

export function unfold(composition: Composition) {
  const layers: CompositionNode[] = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.orange }),
    text(composition, {
      content: "Let it",
      font_size: 170,
      font_weight: 600,
      color: palette.ink,
      position: `=vec2(105, ${move(460, 225, 78, 20)})` as const,
      motion_blur: 180,
    }),
    text(composition, {
      content: "unfold.",
      font_family: fonts.serif,
      font_size: 235,
      color: palette.ink,
      position: `=vec2(105, ${move(700, 430, 83, 22)})` as const,
      motion_blur: 180,
    }),
  ];
  for (let index = 0; index < 5; index++) {
    layers.push(
      rectangle(composition, {
        width: 285,
        height: 430,
        fill_paint: index % 2 ? palette.ink : palette.paper,
        position:
          `=vec2(${move(1280, 1080 + index * 77, 81 + index * 3, 24, "out_back")}, ${move(350, 300 + Math.abs(index - 2) * 65, 81 + index * 3, 24, "out_back")})` as const,
        rotation:
          `=${move(0, (index - 2) * 19, 81 + index * 3, 29, "out_back")} + ${move(0, 7, 116, 29, "in_out_cubic")}` as const,
        scale: `=vec2(1, 1) * ${move(0.1, 1, 80 + index * 3, 20, "out_back")}` as const,
        motion_blur: 180,
      }),
    );
  }
  return composite(composition, layers);
}
