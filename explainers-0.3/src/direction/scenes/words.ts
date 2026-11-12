import { clamp, ease, frame, glyph, tween, vec2 } from "@lumiscia/lumen-shared";
import type { HexColor, Num } from "@lumiscia/lumen-shared";
import { text } from "../../components/primitives.js";
import { between, springFrom } from "../../lib/clock.js";
import { plus, point } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { beats } from "../timing.js";

interface Line {
  readonly content: string;
  readonly y: number;
  readonly serif: boolean;
  readonly start: number;
  readonly color: HexColor;
  /** Horizontal shove that pushes the line out. */
  readonly exit: Num;
  readonly end: number;
}

/** Glyphs spring in one after another; the whole line is shoved out by what happens next. */
function line({ content, y, serif, start, color, exit, end }: Line) {
  const settle = springFrom(glyph.mul(1.5).add(start), 260, 16);
  return text({
    content,
    font_family: serif ? fonts.serif : fonts.sans,
    font_size: serif ? 230 : 180,
    font_weight: serif ? 400 : 650,
    letter_spacing: serif ? -4 : -8,
    color,
    render_mode: "msdf",
    position: point(plus(exit, 110), y),
    glyph_offset: vec2(settle.oneMinus().mul(260), 0),
    glyph_opacity: clamp(frame.sub(start).sub(glyph.mul(1.5)).div(3), 0, 1),
    opacity: between(start, end),
    motion_blur: 180,
  });
}

export function words() {
  const shove = tween(0, -1300, beats.flood + 2, 14, ease.inCubic);
  const paper = { color: palette.ink, exit: shove, end: beats.flood + 16 };
  const blue = { color: palette.paper, exit: 0, end: beats.open + 20 };
  return {
    paper: [
      line({ ...paper, content: "Make", y: 190, serif: true, start: beats.eject + 4 }),
      line({ ...paper, content: "room.", y: 460, serif: false, start: beats.eject + 9 }),
    ],
    blue: [
      line({ ...blue, content: "Let it", y: 190, serif: false, start: beats.flood + 18 }),
      line({ ...blue, content: "unfold.", y: 420, serif: true, start: beats.flood + 23 }),
    ],
  };
}
