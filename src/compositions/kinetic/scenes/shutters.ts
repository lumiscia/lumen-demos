import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../../shared/design/palette.js";
import { visible } from "../type/flight.js";
import { panel } from "../type/panel.js";

export function openingShutters(composition: Composition, offset = 0) {
  const start = offset - 16;
  return [-1, 1].map((direction) =>
    panel(composition, {
      width: 900,
      height: 1500,
      anchor: [450, 750],
      position:
        `=vec2(tween(${960 + direction * 220}, ${960 + direction * 1900}, ${start}, 46, 'in_out_cubic') - 450, tween(540, ${540 + direction * 360}, ${start}, 46, 'in_cubic') - 750)` as const,
      rotation: `=tween(0, ${direction * 32}, ${start}, 46, 'in_cubic')` as const,
      fill_paint: palette.orange,
      opacity: visible(offset - 32, offset + 34),
    }),
  );
}

export function waveShutter(composition: Composition) {
  return panel(composition, {
    width: 2300,
    height: 1000,
    position:
      "=vec2(-190, 1500 - tween(0, 1070, 32, 16, 'out_expo') + tween(0, 1050, 52, 20, 'in_cubic'))",
    rotation: "=tween(-8, 0, 32, 16, 'out_cubic') + tween(0, 12, 52, 20, 'in_cubic')",
    fill_paint: palette.orange,
    opacity: visible(32, 78),
  });
}
