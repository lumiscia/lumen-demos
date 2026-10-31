import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { composite, rectangle, text } from "../../../shared/graph/scene.js";
import { move } from "../motion/easing.js";

export function release(composition: Composition) {
  const layers: CompositionNode[] = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.blue }),
  ];
  for (let index = 0; index < 8; index++) {
    const angle = (index * Math.PI) / 4;
    const x = 960 + Math.cos(angle) * 780;
    const y = 510 + Math.sin(angle) * 430;
    layers.push(
      rectangle(composition, {
        width: 140,
        height: 140,
        geometry_kind: index % 2 ? "rectangle" : "ellipse",
        fill_paint: index % 2 ? palette.orange : palette.paper,
        position:
          `=vec2(${move(900, x, 151 + index * 2, 25, "out_back")} + ${move(0, Math.cos(angle) * 500, 202, 34, "in_cubic")}, ${move(450, y, 151 + index * 2, 25, "out_back")} + ${move(0, Math.sin(angle) * 350, 202, 34, "in_cubic")})` as const,
        scale: `=vec2(1, 1) * ${move(0, 1, 151 + index * 2, 15, "out_back")}` as const,
        rotation: `=${move(-90, index * 36, 151 + index * 2, 35, "out_cubic")}` as const,
        motion_blur: 210,
      }),
    );
  }
  layers.push(
    text(composition, {
      content: "Keep",
      font_family: fonts.serif,
      font_size: 210,
      color: palette.paper,
      position: `=vec2(${move(840, 580, 165, 22)}, 295)` as const,
      motion_blur: 180,
    }),
    text(composition, {
      content: "moving.",
      font_size: 170,
      font_weight: 600,
      color: palette.paper,
      position: `=vec2(${move(840, 620, 170, 24)}, 540)` as const,
      motion_blur: 180,
    }),
  );
  return composite(composition, layers);
}
