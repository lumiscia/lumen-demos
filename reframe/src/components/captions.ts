import {
  ease,
  frame,
  hex,
  nodes as n,
  tween,
  vec2,
  when,
  type ExpressionInput,
  type TextSpan,
} from "@lumiscia/lumen-sdk";

import { stack, type Raster } from "../lib/draw.js";
import type { Window } from "../lib/window.js";
import { CAPTION, DISPLAY, INK, WHITE } from "../theme.js";

interface Word {
  readonly text: string;
  /** Film frame the word is said on. */
  readonly at: number;
}

/** Caption lines, two words at a time. */
const LINES: readonly (readonly Word[])[] = [
  [
    { text: "the", at: 68 },
    { text: "city", at: 76 },
  ],
  [
    { text: "never", at: 92 },
    { text: "sleeps", at: 102 },
  ],
  [
    { text: "it", at: 120 },
    { text: "just", at: 126 },
  ],
  [
    { text: "changes", at: 142 },
    { text: "shifts", at: 156 },
  ],
];
const END = 186;

const SIZE = 60;
const INSET = 20;

/** One line, shown from its first word until `end`; each word lights up once it is said. */
function captionLine(window: Window, words: readonly Word[], end: number): Raster {
  const start = words[0]?.at ?? end;
  const content: ExpressionInput<TextSpan>[] = words.map((word, i) => ({
    text: i === words.length - 1 ? word.text : `${word.text} `,
    color: when(frame.gte(word.at), hex(CAPTION), hex(WHITE)),
  }));
  const pop = tween(0.82, 1, start, 6, ease.outBack);
  return n.text({
    content,
    font_family: DISPLAY,
    font_size: SIZE,
    text_transform: "uppercase",
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    stroke: { paint: INK, width: 7 },
    max_width: window.w - INSET * 2,
    max_lines: 1,
    fit: "shrink",
    position: [window.x + window.w / 2, window.y + window.h * 0.64 + SIZE * 0.6],
    scale: vec2(pop, pop),
    opacity: when(frame.gte(start).and(frame.lt(end)), 1, 0),
  });
}

/** Word-by-word captions low in the reels window, each line popping in as it starts. */
export const captions = (window: Window): Raster =>
  stack(...LINES.map((words, i) => captionLine(window, words, LINES[i + 1]?.[0]?.at ?? END)));
