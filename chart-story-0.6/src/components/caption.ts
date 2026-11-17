import { glyph, nodes as n, tween, vec2, type Expr } from "@lumiscia/lumen-shared";
import { H, MONO, type Hex } from "../theme.js";
import { LAND } from "../timing.js";
import type { Layer } from "./sheet.js";

const SIZE = 22;
/** From the visible picture's left edge and the frame's bottom to the caption's baseline. */
const INSET = 54;
const BASELINE = 60;

/** The one annotation: a small monospace line inside the crop's left edge, typed in from `at`. */
export function caption(content: string, colour: Hex, side: Expr<number>, at: number): Layer {
  const typed = tween(0, 1, glyph.mul(0.7).add(at), 20, LAND);
  return n.text({
    content,
    font_family: MONO,
    font_weight: 450,
    font_size: SIZE,
    letter_spacing: 0.3,
    color: colour,
    opacity: 0.86,
    position: vec2(side.add(INSET), H - BASELINE - 0.955 * SIZE),
    glyph_opacity: typed,
    glyph_offset: vec2(typed.oneMinus().mul(-8), 0),
  });
}
