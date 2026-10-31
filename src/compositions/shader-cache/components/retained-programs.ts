import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { pulse } from "../timing.js";

export function retainedPrograms(composition: Composition): CompositionNode[] {
  const layers: CompositionNode[] = [];
  for (let row = 0; row < 3; row += 1) {
    const y = 465 + row * 178;
    layers.push(
      rectangle(composition, {
        position: [88, y],
        width: 550,
        height: 117,
        fill_paint: palette.paper,
      }),
      text(composition, {
        content: `PLAN ${String.fromCharCode(65 + row)}`,
        position: [113, y + 37],
        font_family: fonts.mono,
        font_size: 33,
        color: palette.ink,
      }),
    );
    for (let slot = 0; slot < 2; slot += 1) {
      const x = 422 + slot * 105;
      const cy = y + 34 + slot * 46;
      const rail = slot === 0 ? 884 : 992;
      layers.push(
        rectangle(composition, {
          position: [x, y + 25],
          width: 73,
          height: 67,
          fill_paint: palette.ink,
        }),
        text(composition, {
          content: slot === 0 ? "S" : "T",
          position: [x + 22, y + 33],
          font_family: slot === 0 ? fonts.serif : fonts.sans,
          font_size: 42,
          color: palette.paper,
        }),
        rectangle(composition, {
          position: [638, cy],
          width: rail - 638,
          height: 3,
          fill_paint: palette.ink,
        }),
        rectangle(composition, {
          position:
            `=vec2(638 + ${rail - 662} * ${pulse(row * 0.32 + slot * 0.17, 1.1)}, ${cy - 6})` as const,
          width: 24,
          height: 15,
          fill_paint: palette.paper,
          motion_blur: 180,
        }),
      );
    }
  }
  for (let slot = 0; slot < 2; slot += 1) {
    const rail = slot === 0 ? 884 : 992;
    const y = 465 + slot * 264;
    const cy = y + 90;
    layers.push(
      rectangle(composition, {
        position: [rail, 499 + slot * 46],
        width: 3,
        height: 360,
        fill_paint: palette.ink,
      }),
      rectangle(composition, {
        position: [rail, cy],
        width: 1118 - rail,
        height: 3,
        fill_paint: palette.ink,
      }),
      rectangle(composition, {
        position: [1118, y],
        width: 650,
        height: 190,
        fill_paint: palette.ink,
      }),
      text(composition, {
        content: slot === 0 ? "S" : "T",
        position: [1150, y + 12],
        font_family: slot === 0 ? fonts.serif : fonts.sans,
        font_size: 140,
        color: palette.paper,
      }),
      text(composition, {
        content: slot === 0 ? "SHAPE" : "TEXT",
        position: [1340, y + 70],
        font_family: fonts.mono,
        font_size: 46,
        color: palette.paper,
      }),
    );
  }
  layers.push(
    text(composition, {
      content: "SAME DESCRIPTORS",
      position: [91, 395],
      font_family: fonts.mono,
      font_size: 24,
      color: palette.ink,
    }),
    text(composition, {
      content: "RETAINED PROGRAMS",
      position: [1120, 395],
      font_family: fonts.mono,
      font_size: 24,
      color: palette.ink,
    }),
  );
  return layers;
}
