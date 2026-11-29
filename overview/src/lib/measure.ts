import * as fontkit from "fontkit";

import { HEAVY, SANS } from "../theme.js";
import { fontBytes } from "./environment.js";

const faces = new Map<string, fontkit.Font>();

function face(family: string, weight: number): fontkit.Font {
  const id = `${family}/${weight}`;
  let font = faces.get(id);
  if (font === undefined) {
    const bytes = fontBytes.get(family);
    if (bytes === undefined) {
      throw new Error(`No font file for \`${family}\`.`);
    }
    const base = fontkit.create(bytes as Buffer) as fontkit.Font;
    font = Object.keys(base.variationAxes).length > 0 ? base.getVariation({ wght: weight }) : base;
    faces.set(id, font);
  }
  return font;
}

export interface Measured {
  readonly width: number;
  /** Left edge of each glyph, then the right edge of the last. Ligatures are off, so a glyph is a character. */
  readonly xs: readonly number[];
}

export function measure(text: string, size: number, weight = 500, family = SANS): Measured {
  const font = face(family, weight);
  const run = font.layout(text, { liga: false, dlig: false });
  const xs = [0];
  for (const position of run.positions) {
    xs.push((xs.at(-1) ?? 0) + (position.xAdvance * size) / font.unitsPerEm);
  }
  return { width: xs.at(-1) ?? 0, xs };
}

/** The font size at which `text` is `width` wide. */
export function fit(text: string, width: number, weight = HEAVY, family = SANS): number {
  return Math.floor((width / measure(text, 1000, weight, family).width) * 1000);
}

/** A text node's `position.y` that puts its first baseline at `baseline`, for the default line height. */
export function top(baseline: number, size: number): number {
  return baseline - 0.955 * size;
}
