import {
  expressions as e,
  nodes as n,
  type ExpressionInput,
  type TextSpan,
} from "@lumiscia/lumen-shared";

import { stack, type Raster } from "../lib/raster.js";
import { ACCENT, CAPTION_FONT, CLEAR, HOT, INK, W, WHITE } from "../theme.js";
import { CHUNKS, type CaptionChunk, type CaptionWord } from "../transcript.js";

const SIZE = 112;
const EMPHASIS_SIZE = 150;
const SIDE = 48;
/** Extra room between words, so neighbouring pills never touch. */
const GAP = 22;
/** Middle of the caption line, in the lower-middle third. */
const LINE_Y = 1248;
const STROKE = 8;

/** A word outlined in ink, or on a pill while it is being said; `from` is the chunk's start. */
function wordSpan(word: CaptionWord, from: number): ExpressionInput<TextSpan> {
  const said = e.frame.gte(word.start - from).and(e.frame.lt(word.end - from));
  return {
    text: word.text,
    font_size: word.emphasis ? EMPHASIS_SIZE : SIZE,
    highlight: {
      paint: e.when(said, e.hex(word.emphasis ? HOT : ACCENT), e.hex(CLEAR)),
      padding: [18, 0],
      radius: 24,
    },
    stroke: { paint: INK, width: e.when(said, 0, STROKE) },
  };
}

/** One chunk, on screen only while it is said, popping in as it starts. */
function chunkLine(chunk: CaptionChunk): Raster {
  const content = chunk.words.flatMap((word, i): ExpressionInput<TextSpan>[] => {
    const span = wordSpan(word, chunk.start);
    return i === 0 ? [span] : [{ text: " ", letter_spacing: GAP }, span];
  });
  // Inside the clip, frames count from the chunk's start.
  const pop = e.tween(0.7, 1, 0, 7, "out_back");
  const line = n.text({
    content,
    font_family: CAPTION_FONT,
    font_weight: 800,
    font_size: SIZE,
    letter_spacing: -1,
    text_transform: "lowercase",
    color: WHITE,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    max_width: W - SIDE * 2,
    max_lines: 1,
    fit: "shrink",
    position: [W / 2, LINE_Y],
    scale: e.vec2(pop, pop),
  });
  return n.clip({
    start_frame: chunk.start,
    range_end_frame: chunk.end - chunk.start,
    source: line,
  });
}

/** Every chunk, with a soft shadow under the lot so white text holds on bright footage. */
export function captions(): Raster {
  return n.shadow({
    source: stack(...CHUNKS.map(chunkLine)),
    radius: 24,
    opacity: 0.45,
    color: INK,
  });
}
