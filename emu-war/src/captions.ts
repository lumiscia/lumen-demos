import { ease, frame, nodes as n, tween, vec2, when } from "@lumiscia/lumen-shared";

import type { Layer } from "./ink.js";
import { wordEnd, WORDS } from "./script.js";
import { CAPTION_FONT, INK, W, WHITE } from "./theme.js";

const SIZE = 150;
const SIDE = 40;
/** The caption's centre line, in the lower-middle of the frame. */
const MIDDLE = 1310;

/** One word on screen at a time, popping in as it is said. */
export function captions(): Layer {
  const width = W - SIDE * 2;
  const words = WORDS.map((word, i) => {
    const end = wordEnd(i);
    const pop = tween(0.72, 1, word.at, 6, ease.outBack);
    return n.text({
      content: word.text.replace(/[.,]$/, ""),
      font_family: CAPTION_FONT,
      font_weight: 800,
      font_size: SIZE,
      letter_spacing: -1,
      color: WHITE,
      stroke: { paint: INK, width: 18 },
      alignment_horizontal: "center",
      max_width: width,
      max_lines: 1,
      position: [SIDE, MIDDLE - SIZE * 0.62],
      anchor: [width / 2, SIZE * 0.62],
      scale: vec2(pop, pop),
      opacity: when(frame.gte(word.at).and(frame.lt(end)), 1, 0),
    });
  });
  return n.shadow({
    source: n.raster_multimerge({ layers: words }),
    offset_x: 0,
    offset_y: 8,
    radius: 16,
    opacity: 0.4,
    color: INK,
  });
}
