import { vec2 } from "@lumiscia/lumen-sdk";
import type { HexColor, Num } from "@lumiscia/lumen-sdk";
import { typeset, type Drawing } from "../../lib/draw.js";
import { fonts, palette } from "../../theme.js";

export interface LabelOptions {
  readonly color?: HexColor;
  readonly opacity?: Num;
  readonly size?: number;
  readonly tracking?: number;
}

/** A line of mono type, as the film names nodes, devices and files. */
export function label(content: string, x: Num, y: Num, options: LabelOptions = {}): Drawing {
  return typeset(
    {
      content,
      font_family: fonts.mono,
      font_size: options.size ?? 22,
      letter_spacing: options.tracking ?? 0,
      position: vec2(x, y),
    },
    { fill: options.color ?? palette.ink, opacity: options.opacity ?? 1 },
  );
}
