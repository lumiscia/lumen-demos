import {
  clamp,
  defineComposition,
  frame,
  glyph,
  inExpo,
  max,
  nodes as n,
  outCubic,
  outExpo,
  progress,
  spring,
  vec2,
  type Expr,
  type TextContent,
} from "@lumiscia/lumen-shared";
import { clear, bg, disc, rect, stack } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import {
  alpha,
  CX,
  FOREST,
  GREEN,
  INK,
  MINT,
  MONO,
  ORANGE,
  PAPER,
  PEACH,
  PINK,
  RED,
  SERIF,
  W,
  YELLOW,
  type Hex,
} from "../theme.js";

const CHIPS = [ORANGE, RED, PINK, YELLOW, GREEN, FOREST, MINT, PEACH];
const [SIZE, Y, BOX] = [300, 500, 1600];
const LIFT = fixed(SIZE * 1.05);

/** Each glyph's progress through `length` frames from `at`, `stagger` frames after the last. */
const perGlyph = (at: number, stagger: number, length: number): Expr<number> =>
  clamp(frame.sub(at).sub(glyph.mul(stagger)).div(length), 0, 1);

/** A title whose glyphs rise into a slot at `enter` and, given `leave`, rise out of it. */
function title(content: TextContent, enter: number, leave?: number) {
  const rise = outExpo(perGlyph(enter, 5, 34))
    .oneMinus()
    .mul(LIFT);
  const offset = leave === undefined ? rise : rise.sub(inExpo(perGlyph(leave, 4, 26)).mul(LIFT));
  const text = n.text({
    content,
    font_family: SERIF,
    font_size: SIZE,
    color: INK,
    position: [CX - BOX / 2, Y],
    max_width: BOX,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    glyph_offset: vec2(0, offset),
  });
  const slot = rect(0, Y - SIZE * 0.56, W, SIZE * 1.08, PAPER);
  return n.merge({ base: clear(), overlay: text, mask: slot });
}

function small(content: string, top: number, enter: number, color: Hex, fontSize = 22) {
  return n.text({
    content,
    font_family: MONO,
    font_size: fontSize,
    color,
    position: [CX - 800, top],
    max_width: 1600,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    opacity: outCubic(progress(enter, enter + 40)),
  });
}

/** 0.5.0, then Lumen. Still. */
export const end = defineComposition({
  name: "end",
  build: () => {
    const dot = { text: ".", color: ORANGE };
    const version = title([{ text: "0" }, dot, { text: "5" }, dot, { text: "0" }], 8, 150);
    const name = title("Lumen", 172);
    const url = small("github.com/lumiscia/lumen-oss", 726, 230, INK);
    const credit = small(
      "every frame of this film is one JSON composition, rendered by Lumen 0.5.0",
      990,
      260,
      alpha(INK, 0.55),
      18,
    );
    const chips = CHIPS.map((color, i) => {
      const at = 236 + i * 4;
      const pop = spring(max(0, frame.sub(at).div(60)), 260, 16);
      return disc(CX - 7 * 21 + i * 42, 800, 22, color, { scale: vec2(1, 1).mul(pop) });
    });
    return stack(bg(PAPER), version, name, url, ...chips, credit);
  },
});
