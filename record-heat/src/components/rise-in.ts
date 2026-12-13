import { expressions as e, type NodeProps } from "@lumiscia/lumen-shared";

import { ramp } from "../lib/ramp.js";

export type RiseInGlyphs = Required<Pick<NodeProps<"text">, "glyph_opacity" | "glyph_offset">>;

/** Glyph params that fade each glyph in as it rises 10 px into place, `stagger` frames apart. */
export function riseIn(start: number, stagger: number): RiseInGlyphs {
  const lit = ramp(e.frame, e.glyph.mul(stagger).add(start), 7);
  return { glyph_opacity: lit, glyph_offset: e.vec2(0, lit.sub(1).mul(-10)) };
}
