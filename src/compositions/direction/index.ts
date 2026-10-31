import type { DemoDefinition } from "../../shared/demo.js";
import { fonts, palette } from "../../shared/design/palette.js";
import { createScene, finish, rectangle, text } from "../../shared/graph/scene.js";

function create() {
  const composition = createScene("Direction / in motion", 8);
  return finish(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    rectangle(composition, {
      width: 880,
      height: 1080,
      position: "=vec2(1160 - 140 * sin(time * 0.65), 0)",
      rotation: "=8 * sin(time * 0.45)",
      fill_paint: palette.orange,
      motion_blur: 180,
    }),
    text(composition, {
      content: "Words",
      font_family: fonts.serif,
      font_size: 298,
      position: "=vec2(100 + 20 * sin(time), 180)",
      color: palette.ink,
      motion_blur: 180,
    }),
    text(composition, {
      content: "in motion.",
      font_size: 208,
      font_weight: 600,
      position: "=vec2(100 - 24 * sin(time * 0.8), 520)",
      color: palette.ink,
      motion_blur: 180,
    }),
    text(composition, {
      content: "Lumen",
      font_family: fonts.mono,
      font_size: 30,
      position: [110, 975],
      color: palette.ink,
    }),
  ]);
}

export default {
  id: "direction",
  title: "In motion",
  description: "Initial typography and color direction.",
  durationSeconds: 8,
  fps: 30,
  width: 1920,
  height: 1080,
  posterFrame: 60,
  create,
} satisfies DemoDefinition;
