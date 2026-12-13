import {
  defineComposition,
  expressions as e,
  nodes as n,
  type Expr,
  type HexColor,
  type TextContent,
} from "@lumiscia/lumen-shared";
import { circle, fill, rect, render, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import {
  alpha,
  CX,
  fonts,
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
  RELEASE,
  SERIF,
  W,
  YELLOW,
} from "../theme.js";

const CHIPS = [ORANGE, RED, PINK, YELLOW, GREEN, FOREST, MINT, PEACH];
const [SIZE, Y] = [300, 500];
/** How far a glyph travels into and out of its slot. */
const LIFT = Math.round(SIZE * 1.05);

/** Each glyph's progress through `length` frames from `at`, `stagger` frames after the last. */
const perGlyph = (at: number, stagger: number, length: number): Expr<number> =>
  e.clamp(e.frame.sub(at).sub(e.glyph.mul(stagger)).div(length), 0, 1);

/** A title whose glyphs rise into a slot at `enter` and, given `leave`, rise out of it. */
function title(content: TextContent, enter: number, leave?: number): Raster {
  const rise = e
    .out_expo(perGlyph(enter, 5, 34))
    .oneMinus()
    .mul(LIFT);
  const offset = leave === undefined ? rise : rise.sub(e.in_expo(perGlyph(leave, 4, 26)).mul(LIFT));
  const text = n.text({
    content,
    font_family: SERIF,
    font_size: SIZE,
    color: INK,
    position: [CX, Y],
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    glyph_offset: e.vec2(0, offset),
  });
  const slot = render(fill(rect(0, Y - SIZE * 0.56, W, SIZE * 1.08), PAPER));
  return n.merge({ base: bg("#00000000"), overlay: text, mask: slot });
}

/** A line of small type centred at `y`, fading in from `enter`. */
function caption(content: string, y: number, enter: number, color: HexColor, size: number): Raster {
  return n.text({
    content,
    font_family: MONO,
    font_size: size,
    color,
    position: [CX, y],
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    opacity: e.tween(0, 1, enter, 40, "out_cubic"),
  });
}

function scene(): Raster {
  const [major, minor, patch] = RELEASE.split(".");
  const dot = { text: ".", color: ORANGE };
  const version = title([{ text: major! }, dot, { text: minor! }, dot, { text: patch! }], 8, 150);
  const name = title("Lumen", 172);
  const url = caption("github.com/lumiscia/lumen-oss", 726, 230, INK, 22);
  const credit = caption(
    "every frame of this film is one JSON composition, rendered by Lumen",
    990,
    260,
    alpha(INK, 0.55),
    18,
  );
  const chips = CHIPS.map((color, i) => {
    const at = 236 + i * 4;
    const pop = e.max(0.001, e.spring(e.max(0, e.frame.sub(at).div(60)), 260, 16));
    const x = CX + (i - (CHIPS.length - 1) / 2) * 42;
    return fill(circle(x, 800, 22, { scale: e.vec2(pop, pop) }), color);
  });
  return stack(bg(PAPER), version, name, url, render(...chips), credit);
}

/** The release number, then Lumen, then where to find it. */
export const end = defineComposition({ name: "end", assets: fonts, root: scene() });
