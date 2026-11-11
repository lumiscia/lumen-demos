import type { TextContent } from "@lumiscia/lumen-shared";
import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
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
} from "../palette.js";

const CHIPS = [ORANGE, RED, PINK, YELLOW, GREEN, FOREST, MINT, PEACH];

/** 0.5.0, then Lumen. Still. */
export const end: Shot = (g, t) => {
  const [size, y, boxW] = [300, 500, 1600];
  const lift = (size * 1.05).toFixed(0);

  const title = (content: TextContent, enter: number, leave?: number) => {
    const rise = `(1 - ease('out_expo', clamp((${t.L} - ${enter} - glyph * 5) / 34, 0, 1)))`;
    let offset = `${lift} * ${rise}`;
    if (leave !== undefined) {
      offset += ` - ${lift} * ease('in_expo', clamp((${t.L} - ${leave} - glyph * 4) / 26, 0, 1))`;
    }
    const text = g.add({
      type: "text",
      params: {
        content,
        font_family: SERIF,
        font_size: size,
        color: INK,
        position: [CX - boxW / 2, y],
        max_width: boxW,
        alignment_horizontal: "center",
        alignment_vertical: "middle",
        glyph_offset: expr(`vec2(0, ${offset})`),
      },
    });
    return g.merge(g.clear(), text, undefined, g.rect(0, y - size * 0.56, W, size * 1.08, PAPER));
  };

  const small = (content: string, top: number, enter: number, color: Hex, fontSize = 22) =>
    g.add({
      type: "text",
      params: {
        content,
        font_family: MONO,
        font_size: fontSize,
        color,
        position: [CX - 800, top],
        max_width: 1600,
        alignment_horizontal: "center",
        alignment_vertical: "middle",
        opacity: expr(t.ez(enter, enter + 40, "out_cubic")),
      },
    });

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
    return g.disc(CX - 7 * 21 + i * 42, 800, 22, color, {
      scale: expr(`vec2(1, 1) * spring(max(0, (${t.L} - ${at}) / 60), 260, 16)`),
    });
  });
  return g.stack(g.bg(PAPER), version, name, url, ...chips, credit);
};
