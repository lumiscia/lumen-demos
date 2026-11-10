import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle, text } from "../../src/shared/graph/scene.js";
import { beats } from "../motion/beats.js";
import { allocatedFraction } from "../motion/envelope.js";

interface Line {
  readonly content: string;
  readonly serif: boolean;
  readonly x: number;
  readonly enter: number;
  readonly exit?: number;
}

const lines: readonly Line[] = [
  { content: "Same image.", serif: false, x: 80, enter: 0.45, exit: beats.swap },
  { content: "Less texture.", serif: true, x: 760, enter: beats.contract + 0.9, exit: beats.swap },
  { content: "Unknown bounds.", serif: false, x: 80, enter: beats.swap + 0.3 },
  { content: "Full frame.", serif: true, x: 1010, enter: beats.expand + 0.85 },
];

/** Lines rise in with overshoot and lift out together, clearing before the next pair arrives. */
export function headline(composition: Composition): CompositionNode[] {
  return lines.map((line) => {
    const rise = `out_back(clamp((time - ${line.enter}) / 0.5, 0, 1))`;
    const lift = line.exit ? `in_cubic(clamp((time - ${line.exit}) / 0.22, 0, 1))` : "0";
    return text(composition, {
      content: line.content,
      font_family: line.serif ? fonts.serif : fonts.sans,
      font_size: line.serif ? 124 : 104,
      font_weight: line.serif ? 400 : 600,
      letter_spacing: line.serif ? 0 : -4,
      color: line.serif ? palette.orange : palette.ink,
      position:
        `=vec2(${line.x}, ${line.serif ? 70 : 84} + 60 * (1 - ${rise}) - 50 * ${lift})` as const,
      opacity: `=clamp((time - ${line.enter}) / 0.15, 0, 1) * (1 - ${lift})` as const,
    });
  });
}

const track = { x: 470, y: 1004, width: 1360 } as const;

/** Sum of the three allocations, including the one layer that falls back to full frame. */
export function meter(composition: Composition): CompositionNode[] {
  const value = `(${allocatedFraction.expr})`;
  return [
    text(composition, {
      content: "TEXTURE AREA",
      position: [88, 988],
      font_family: fonts.mono,
      font_size: 26,
      color: palette.ink,
    }),
    text(composition, {
      content: `=round(${value} * 100)` as const,
      position: [300, 988],
      max_width: 80,
      alignment_horizontal: "right",
      font_family: fonts.mono,
      font_size: 26,
      color: palette.ink,
    }),
    text(composition, {
      content: "%",
      position: [386, 988],
      font_family: fonts.mono,
      font_size: 26,
      color: palette.ink,
    }),
    rectangle(composition, {
      position: [track.x, track.y + 6],
      width: track.width,
      height: 2,
      fill_paint: palette.muted,
    }),
    rectangle(composition, {
      position: [track.x, track.y],
      width: track.width,
      height: 14,
      fill_paint: palette.ink,
      scale: `=vec2(${value} * out_cubic(clamp(time / 0.8, 0, 1)), 1)` as const,
    }),
  ];
}
