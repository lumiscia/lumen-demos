import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { composite, rectangle, text } from "../../../shared/graph/scene.js";
import { move } from "../motion/easing.js";

export function burst(composition: Composition) {
  const layers: CompositionNode[] = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    text(composition, {
      content: "Make",
      font_family: fonts.serif,
      font_size: 224,
      color: palette.ink,
      position: `=vec2(${move(-650, 110, 0, 22)}, 230)` as const,
      motion_blur: 180,
    }),
    text(composition, {
      content: "room.",
      font_size: 196,
      font_weight: 650,
      color: palette.ink,
      position: `=vec2(${move(-700, 105, 4, 24)}, 485)` as const,
      motion_blur: 180,
    }),
  ];
  const destinations = [
    [1050, 150],
    [1530, 110],
    [1590, 650],
    [1030, 760],
    [1380, 850],
    [1670, 400],
  ] as const;
  for (const [index, [x, y]] of destinations.entries()) {
    const start = 16 + index * 2;
    const size = 88 + (index % 3) * 25;
    layers.push(
      rectangle(composition, {
        width: size,
        height: size,
        geometry_kind: index % 3 === 0 ? "ellipse" : "rectangle",
        fill_paint: index % 2 ? palette.orange : palette.blue,
        position:
          `=vec2(${move(1260, x, start, 23, "out_back")} + ${move(0, (x - 1260) * 0.2, start + 23, 28, "in_quad")}, ${move(490, y, start, 23, "out_back")})` as const,
        rotation: `=${move(-90, index * 29 - 45, start, 27, "out_cubic")}` as const,
        scale: `=vec2(1, 1) * ${move(0, 1, start, 14, "out_back")}` as const,
        motion_blur: 180,
      }),
    );
  }
  for (const side of [-1, 1]) {
    layers.push(
      rectangle(composition, {
        width: 140,
        height: 280,
        fill_paint: palette.ink,
        position:
          `=vec2(${1260 + side * 70} + ${move(0, side * 180, 8, 20, "out_back")}, 410)` as const,
        rotation: `=${move(0, side * 18, 8, 24, "out_back")}` as const,
        motion_blur: 180,
      }),
    );
  }
  return composite(composition, layers);
}
