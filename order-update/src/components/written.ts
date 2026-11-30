import { ease, glyph, random, tween, vec2, type NodeProps } from "@lumiscia/lumen-sdk";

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
  const at = glyph.mul(stagger).add(start);
  const away = tween(0, 1, glyph.mul(0.5).add(outAt), 12, ease.inCubic);
  const jitter = (seed: number) => random(BOIL.add(seed), glyph).sub(0.5).mul(1.4);
  return {
    glyph_opacity: tween(0, 1, at, 5, ease.outCubic).mul(away.mul(-1).add(1)),
    glyph_offset: vec2(
      jitter(3),
      tween(drop, 0, at, 16, ease.outBack).sub(away.mul(drop)).add(jitter(11)),
    ),
    glyph_rotation: tween(-7, 0, at, 16, ease.outBack),
  };
}
