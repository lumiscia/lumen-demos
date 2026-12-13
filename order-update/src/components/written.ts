import { expressions as e, type NodeProps } from "@lumiscia/lumen-shared";

import { BOIL } from "./boil.js";

export type WrittenGlyphs = Required<
  Pick<NodeProps<"text">, "glyph_opacity" | "glyph_offset" | "glyph_rotation">
>;

export interface Writing {
  /** The frame the first glyph is set down on. */
  readonly start: number;
  /** Frames between one glyph and the next. */
  readonly stagger: number;
  /** The frame the glyphs start lifting away. */
  readonly outAt: number;
  /** How far each glyph drops into place, and rises when it leaves. */
  readonly drop?: number;
}

/**
 * Glyph params that set a text down one glyph after another and lift it away, each glyph nudged
 * a little on the boil so the type sits on the page like the drawings do.
 */
export function written({ start, stagger, outAt, drop = 26 }: Writing): WrittenGlyphs {
  const at = e.glyph.mul(stagger).add(start);
  const away = e.tween(0, 1, e.glyph.mul(0.5).add(outAt), 12, "in_cubic");
  const jitter = (seed: number) => e.random(BOIL.add(seed), e.glyph).sub(0.5).mul(1.4);
  return {
    glyph_opacity: e.tween(0, 1, at, 5, "out_cubic").mul(away.mul(-1).add(1)),
    glyph_offset: e.vec2(
      jitter(3),
      e.tween(drop, 0, at, 16, "out_back").sub(away.mul(drop)).add(jitter(11)),
    ),
    glyph_rotation: e.tween(-7, 0, at, 16, "out_back"),
  };
}
