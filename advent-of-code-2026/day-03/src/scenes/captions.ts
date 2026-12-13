import { expressions as e, nodes as n, type Expr, type HexColor } from "@lumiscia/lumen-shared";

import { render, type Drawing, type Raster } from "../lib/nodes.js";
import { CAPTION } from "../layout.js";
import { GOLD, GREEN, ICE, SANS, TAG_RED, W, WHITE } from "../theme.js";
import { FRAMES, at } from "../timing.js";
import { CAPTIONS, type Word } from "../voice.js";

const COLORS = { gold: GOLD, green: GREEN, ice: ICE } as const;
const WEIGHT = 700;

/** Room between words beyond a space, for the pill. */
const SPREAD = 8;
const PILL = { pad: 17, height: 84, radius: 24 } as const;
/** The pill reaches a word as it is said: it leaves a little before, and slides for this long. */
const SLIDE = { lead: 4, frames: 9 } as const;

interface Placed {
  readonly text: string;
  readonly color: HexColor;
  readonly start: number;
  readonly x: Expr<number>;
  readonly y: number;
  readonly width: Expr<number>;
}

/** Lumen measures the type, so the pill fits whatever a word says in whatever font. */
const measure = (text: string): Expr<number> =>
  e.text_width(text, CAPTION.size, 0, SANS.name, WEIGHT);

/** A line's words, centred on screen. */
function place(line: readonly Word[], row: number): Placed[] {
  const upTo = (count: number): Expr<number> =>
    measure(
      line
        .slice(0, count)
        .map(([text]) => text)
        .join(" "),
    );
  const middle = upTo(line.length).div(2);
  return line.map(([text, start, color], i) => {
    const width = measure(text);
    return {
      text,
      color: color ? COLORS[color] : WHITE,
      start: at(start),
      x: upTo(i + 1)
        .sub(width.div(2))
        .sub(middle)
        .add(W / 2 + SPREAD * (i - (line.length - 1) / 2)),
      y: CAPTION.y + row * CAPTION.leading,
      width,
    };
  });
}

/** A value that slides to each word's own as the word is said. */
const follow = (
  words: readonly Placed[],
  first: Placed,
  value: (word: Placed) => Expr<number>,
): Expr<number> =>
  e.moves(
    value(first),
    words.slice(1).map((word, i) => ({
      by: value(word).sub(value(words[i] ?? first)),
      start: word.start - SLIDE.lead,
      duration: SLIDE.frames,
      ease: "in_out_cubic",
    })),
  );

function pill(words: readonly Placed[], first: Placed, shown: Expr<number>): Drawing {
  const grown = e.tween(0, 1, first.start - SLIDE.lead, 12, "out_back");
  const width = follow(words, first, (word) => word.width.add(PILL.pad * 2)).mul(grown);
  const height = grown.mul(PILL.height);
  const x = follow(words, first, (word) => word.x);
  const y = follow(words, first, (word) => e.expr<number>(String(word.y)));
  return n.fill_2d({
    geometry: n.shape_2d({
      geometry_kind: "rectangle",
      width,
      height,
      border_radius: PILL.radius,
      position: e.vec2(x.sub(width.div(2)), y.sub(height.div(2))),
    }),
    paint: TAG_RED,
    opacity: e.tween(0, 1, first.start - SLIDE.lead, 3).mul(shown),
  });
}

/** A word, white on the pill while it is said and then its own colour. */
function spoken(word: Placed, next: Placed | undefined, shown: Expr<number>): Drawing {
  const left = next ? next.start : FRAMES;
  return n.fill_2d({
    geometry: n.text_2d({
      content: word.text,
      font_family: SANS,
      font_weight: WEIGHT,
      font_size: e.tween(CAPTION.size * 0.8, CAPTION.size, word.start - 3, 9, "out_back"),
      alignment_horizontal: "center",
      alignment_vertical: "middle",
      position: e.vec2(word.x, word.y),
    }),
    paint: e.when(e.frame.lt(left), e.hex(WHITE), e.hex(word.color)),
    opacity: e.tween(0, 1, word.start - 3, 5).mul(shown),
  });
}

/** What the voice says, a word at a time, with a pill that slides to each word. */
export function captions(): Raster {
  const blocks = CAPTIONS.map((lines) => lines.flatMap(place));
  return render(
    ...blocks.map((words, block) => {
      const [first] = words;
      if (!first) throw new Error("a caption block has no words");
      const following = blocks[block + 1]?.[0];
      const out = following ? following.start - 14 : FRAMES;
      const from = first.start - SLIDE.lead;
      const shown = e.tween(1, 0, out, 10);
      // Nothing in a block is measured while it is off screen.
      return n.switch_2d({
        selected_layer: e.when(e.frame.gte(from).and(e.frame.lt(out + 10)), 0, 1),
        drawings: [
          n.merge_2d({
            drawings: [
              pill(words, first, shown),
              ...words.map((word, i) => spoken(word, words[i + 1], shown)),
            ],
          }),
        ],
      });
    }),
  );
}
