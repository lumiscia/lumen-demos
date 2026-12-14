import { readFile } from "node:fs/promises";
import { fonts } from "@lumen-demos/fonts";
import * as fontkit from "fontkit";

import { HEAVY, SANS, type Font } from "../theme.js";

const files: ReadonlyMap<string, Buffer> = new Map(
  await Promise.all(fonts.map(async ({ family, url }) => [family, await readFile(url)] as const)),
);
const faces = new Map<string, fontkit.Font>();

function face(family: Font, weight: number): fontkit.Font {
  const id = `${family.name}/${weight}`;
  const cached = faces.get(id);
  if (cached !== undefined) {
    return cached;
  }
  const bytes = files.get(family.name);
  if (bytes === undefined) {
    throw new Error(`No font file for \`${family.name}\`.`);
  }
  const base = fontkit.create(bytes) as fontkit.Font;
  const font =
    Object.keys(base.variationAxes).length > 0 ? base.getVariation({ wght: weight }) : base;
  faces.set(id, font);
  return font;
}

/** Left edge of each glyph of `text` set without ligatures, then the right edge of the last. */
export function glyphEdges(
  text: string,
  size: number,
  weight = 500,
  family: Font = SANS,
): number[] {
  const font = face(family, weight);
  const run = font.layout(text, { liga: false, dlig: false });
  const edges = [0];
  for (const position of run.positions) {
    edges.push((edges.at(-1) ?? 0) + (position.xAdvance * size) / font.unitsPerEm);
  }
  return edges;
}

export function textWidth(text: string, size: number, weight = 500, family: Font = SANS): number {
  return glyphEdges(text, size, weight, family).at(-1) ?? 0;
}

/** The font size at which `text` is `width` wide. */
export function fitSize(text: string, width: number, weight = HEAVY, family: Font = SANS): number {
  return Math.floor((width / textWidth(text, 1000, weight, family)) * 1000);
}
