import type { HexColor } from "@lumiscia/lumen-shared";
import { rect, text } from "../../components/primitives.js";
import { fonts, palette } from "../../theme.js";
import { plan, planGroup } from "../lib/layout.js";
import { place } from "../lib/motion.js";

type Mark = readonly [number, number, number, number, "rectangle" | "ellipse", HexColor];

/** Each plan draws different content, but asks for the same two programs. */
const contents: readonly (readonly Mark[])[] = [
  [
    [26, 72, 96, 96, "ellipse", palette.orange],
    [140, 84, 200, 22, "rectangle", palette.ink],
    [140, 128, 140, 22, "rectangle", palette.ink],
  ],
  [
    [26, 72, 150, 96, "rectangle", palette.blue],
    [196, 80, 80, 80, "ellipse", palette.ink],
    [296, 110, 60, 50, "rectangle", palette.orange],
  ],
  [
    [26, 92, 64, 64, "rectangle", palette.ink],
    [108, 72, 64, 64, "rectangle", palette.orange],
    [190, 104, 64, 64, "rectangle", palette.blue],
    [272, 84, 72, 72, "ellipse", palette.ink],
  ],
];

export function planCard(index: number) {
  const group = planGroup(index);
  return [
    rect({
      ...place(group, 10, 10),
      width: plan.width,
      height: plan.height,
      border_radius: 14,
      fill_paint: palette.ink,
    }),
    rect({
      ...place(group, 0, 0),
      width: plan.width,
      height: plan.height,
      border_radius: 14,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 3,
    }),
    text({
      ...place(group, 26, 22),
      content: `PLAN ${"ABC"[index]}`,
      font_family: fonts.mono,
      font_size: 24,
      color: palette.ink,
    }),
    ...contents[index]!.map(([x, y, width, height, geometry_kind, color]) =>
      rect({
        ...place(group, x, y),
        geometry_kind,
        width,
        height,
        border_radius: geometry_kind === "rectangle" ? 6 : 0,
        fill_paint: color,
      }),
    ),
  ];
}
