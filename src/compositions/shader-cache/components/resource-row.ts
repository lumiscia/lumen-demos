import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { rectangle, text } from "../../../shared/graph/scene.js";
import { changed, timing } from "../timing.js";

export function resourceRow(
  composition: Composition,
  kind: "bindings" | "uniforms",
): CompositionNode[] {
  const binding = kind === "bindings";
  const y = binding ? 460 : 750;
  const old = binding ? "TEX 1" : "0.5";
  const next = binding ? "TEX 2" : "0.8";
  return [
    text(composition, {
      content: binding ? "BIND GROUPS" : "UNIFORM BYTES",
      position: [90, y + 38],
      font_family: fonts.mono,
      font_size: 34,
      color: palette.paper,
    }),
    text(composition, {
      content: binding ? "TEXTURE GENERATION" : "VALUE",
      position: [592, y - 52],
      font_family: fonts.mono,
      font_size: 21,
      color: palette.paper,
    }),
    rectangle(composition, {
      position: [590, y],
      width: 225,
      height: 125,
      fill_paint: palette.paper,
    }),
    rectangle(composition, {
      position: [590, y],
      width: 225,
      height: 125,
      fill_paint: palette.orange,
      opacity: `=${changed}` as const,
    }),
    ...[old, next].map((content, index) =>
      text(composition, {
        content,
        position: [620, y + 35],
        font_family: fonts.mono,
        font_size: 42,
        color: palette.ink,
        opacity: index === 0 ? (`=1 - ${changed}` as const) : (`=${changed}` as const),
      }),
    ),
    rectangle(composition, {
      position: [815, y + 61],
      width: 250,
      height: 3,
      fill_paint: palette.paper,
      opacity: binding ? 1 : (`=${changed}` as const),
    }),
    rectangle(composition, {
      position:
        `=vec2(815 + 225 * tween(0, 1, ${timing.change + 4}, 13, 'linear'), ${y + 55})` as const,
      width: 25,
      height: 15,
      fill_paint: palette.orange,
      opacity:
        `=tween(0, 1, ${timing.change + 4}, 2, 'linear') * (1 - tween(0, 1, ${timing.change + 17}, 3, 'linear'))` as const,
      motion_blur: 180,
    }),
    rectangle(composition, {
      position: [1065, y],
      width: 340,
      height: 125,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: palette.paper,
      stroke_width: 3,
    }),
    rectangle(composition, {
      position: [1065, y],
      width: 340,
      height: 125,
      fill_paint: palette.orange,
      opacity: `=tween(0, 1, ${timing.change + 17}, 5, 'out_cubic')` as const,
    }),
    text(composition, {
      content: binding ? "GROUP" : "BUFFER",
      position: [1100, y + 35],
      font_family: fonts.mono,
      font_size: 42,
      color: palette.paper,
    }),
    ...[binding ? "REUSE" : "SKIP WRITE", binding ? "REBUILD" : "WRITE"].map((content, index) =>
      text(composition, {
        content,
        position: [1470, y + 39],
        font_family: fonts.mono,
        font_size: 34,
        color: palette.orange,
        opacity: index === 0 ? (`=1 - ${changed}` as const) : (`=${changed}` as const),
      }),
    ),
  ];
}
