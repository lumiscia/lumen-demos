import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { allocations } from "../components/allocation.js";
import { artwork } from "../components/artwork.js";
import { camera } from "../components/camera.js";
import { visibility } from "../timing.js";

export function domainScene(composition: Composition) {
  const layers = [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    text(composition, {
      content: "LUMEN / TEXTURE DOMAINS",
      position: [88, 55],
      font_family: fonts.mono,
      font_size: 27,
      color: palette.ink,
    }),
    text(composition, {
      content: "Same image.",
      position: [80, 128],
      font_size: 120,
      font_weight: 600,
      letter_spacing: -5,
      color: palette.ink,
    }),
    text(composition, {
      content: "Less texture.",
      position: [870, 133],
      font_family: fonts.serif,
      font_size: 136,
      color: palette.orange,
    }),
    text(composition, {
      content: "BEFORE / FULL CANVAS",
      position: [91, 281],
      font_family: fonts.mono,
      font_size: 25,
      color: palette.ink,
      opacity: "=1 - tween(0, 1, 100, 12, 'out_cubic')",
    }),
    text(composition, {
      content: "AFTER / TIMELINE UNION",
      position: "=vec2(91 + tween(80, 0, 116, 22, 'out_cubic'), 281)",
      font_family: fonts.mono,
      font_size: 25,
      color: palette.ink,
      opacity: visibility(116, 284),
      motion_blur: 180,
    }),
    ...allocations(composition),
    ...artwork(composition),
    ...["SHAPE", "TEXT", "TRANSFORM"].map((content, index) =>
      text(composition, {
        content,
        position: [189 + index * 565, 943],
        font_family: fonts.mono,
        font_size: 25,
        color: palette.ink,
      }),
    ),
  ];

  const scale = "1 + tween(0, 0.035, 31, 240, 'linear')";
  return camera(composition, layers, {
    scale_x: `=${scale}` as const,
    scale_y: `=${scale}` as const,
    translate_y: "=-tween(0, 18, 31, 240, 'linear')",
  });
}
