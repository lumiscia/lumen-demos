import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { stepped, steppedText } from "../lib/tracks.js";
import { spoken, wordEnd, WORDS } from "../script.js";
import { CAPTION_FONT, INK, W, WHITE } from "../theme.js";
import type { Drawing } from "./nodes.js";

const SIZE = 150;
/** The caption's centre line, in the lower-middle of the frame. */
const MIDDLE = 1310;
/** The ink edge around the white letters, outside them. */
const EDGE = 18;

/**
 * One word on screen at a time, popping in as it is said: a single outline whose text steps
 * through the script, white over a thick ink edge with a soft drop shadow.
 */
export function captions(): Drawing {
  const steps: [number, string][] = [[0, ""]];
  WORDS.forEach((word, i) => {
    const end = wordEnd(i);
    steps.push([word.at, spoken(word)]);
    if (end !== WORDS[i + 1]?.at) steps.push([end, ""]);
  });
  const said = stepped(WORDS.map((word) => [word.at, word.at]));
  const pop = e.tween([0.72, 0.72], [1, 1], said, 6, "out_back");

  const word = n.text_2d({
    content: steppedText(steps),
    font_family: CAPTION_FONT,
    font_weight: 800,
    font_size: SIZE,
    letter_spacing: -1,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: [W / 2, MIDDLE],
    scale: pop,
  });
  const edge = n.shadow_2d({
    drawing: n.stroke_2d({ geometry: word, paint: INK, width: EDGE * 2 }),
    shadows: [{ color: INK, offset: [0, 8], radius: 16, opacity: 0.4 }],
  });
  return n.merge_2d({ drawings: [edge, n.fill_2d({ geometry: word, paint: WHITE })] });
}
