import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { text } from "../../src/shared/graph/scene.js";
import { between, expression, spring, tween } from "../../src/shared/motion/tween.js";
import { beats } from "../stage.js";

interface Line {
  readonly content: string;
  readonly y: number;
  readonly serif: boolean;
  readonly start: number;
}

/** Glyphs spring in one after another; the whole line is shoved out by what happens next. */
function line(
  composition: Composition,
  { content, y, serif, start }: Line,
  color: `#${string}`,
  exit: string,
  end: number,
) {
  const settle = spring(`${start} + glyph * 1.5`, 260, 16);
  return text(composition, {
    content,
    font_family: serif ? fonts.serif : fonts.sans,
    font_size: serif ? 230 : 180,
    font_weight: serif ? 400 : 650,
    letter_spacing: serif ? -4 : -8,
    color,
    render_mode: "msdf",
    position: expression(`vec2(110 + ${exit}, ${y})`),
    glyph_offset: expression(`vec2((1 - ${settle}) * 260, 0)`),
    glyph_opacity: expression(`clamp((frame - ${start} - glyph * 1.5) / 3, 0, 1)`),
    opacity: expression(between(start, end)),
    motion_blur: 180,
  });
}

export function words(composition: Composition) {
  const shove = tween(0, -1300, beats.flood + 2, 14, "in_cubic");
  return {
    paper: [
      line(
        composition,
        { content: "Make", y: 190, serif: true, start: beats.eject + 4 },
        palette.ink,
        shove,
        beats.flood + 16,
      ),
      line(
        composition,
        { content: "room.", y: 460, serif: false, start: beats.eject + 9 },
        palette.ink,
        shove,
        beats.flood + 16,
      ),
    ],
    blue: [
      line(
        composition,
        { content: "Let it", y: 190, serif: false, start: beats.flood + 18 },
        palette.paper,
        "0",
        beats.open + 20,
      ),
      line(
        composition,
        { content: "unfold.", y: 420, serif: true, start: beats.flood + 23 },
        palette.paper,
        "0",
        beats.open + 20,
      ),
    ],
  };
}
