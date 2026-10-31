import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { camera } from "../components/camera.js";
import { resourceRow } from "../components/resource-row.js";

export function resourceScene(composition: Composition) {
  const layers = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.ink }),
    text(composition, {
      content: "BINDINGS / UNIFORMS",
      position: [88, 58],
      font_family: fonts.mono,
      font_size: 28,
      color: palette.paper,
    }),
    text(composition, {
      content: "Keep what works.",
      position: [80, 124],
      font_family: fonts.serif,
      font_size: 188,
      color: palette.paper,
    }),
    ...resourceRow(composition, "bindings"),
    ...resourceRow(composition, "uniforms"),
  ];
  const scale = "1 + tween(0, 0.035, 273, 87, 'linear')";
  return camera(composition, layers, {
    scale_x: `=${scale}` as const,
    scale_y: `=${scale}` as const,
  });
}
