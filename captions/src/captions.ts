import {
  ease,
  frame,
  hex,
  nodes as n,
  tween,
  vec2,
  when,
  type TextSpan,
} from "@lumiscia/lumen-shared";

import type { Layer } from "./footage.js";
import { ACCENT, CAPTION_FONT, CLEAR, HOT, INK, W, WHITE } from "./theme.js";
import { chunkEnd, TRANSCRIPT, type Chunk } from "./transcript.js";

const SIZE = 112;
const EMPHASIS_SIZE = 150;
const SIDE = 48;
/** Extra room between words, so neighbouring pills never touch. */
const GAP = 22;
/** Top of a regular caption line, in the lower-middle third. */
const TOP = 1180;
const STROKE = 8;

/** One chunk: it pops in, and the word being said sits on a pill. */
function chunkLayer(chunk: Chunk, end: number): Layer {
  const start = chunk.words[0]!.at;
  const content: TextSpan[] = chunk.words.flatMap((word, i): TextSpan[] => {
    const next = chunk.words[i + 1]?.at ?? end;
    const said = frame.gte(word.at).and(frame.lt(next));
    const pill = word.emphasis ? HOT : ACCENT;
    const span: TextSpan = {
      text: word.text,
      font_size: word.emphasis ? EMPHASIS_SIZE : SIZE,
      highlight: {
        paint: when(said, hex(pill), hex(CLEAR)).toString(),
        padding: [18, 0],
        radius: 24,
      },
      stroke: { paint: INK, width: when(said, 0, STROKE).toString() },
    };
    return i === 0 ? [span] : [{ text: " ", letter_spacing: GAP }, span];
  });
  const size = chunk.words.some((word) => word.emphasis) ? EMPHASIS_SIZE : SIZE;
  const pop = tween(0.7, 1, start, 7, ease.outBack);
  const width = W - SIDE * 2;
  return n.text({
    content,
    font_family: CAPTION_FONT,
    font_weight: 800,
    font_size: SIZE,
    letter_spacing: -1,
    text_transform: "lowercase",
    color: WHITE,
    alignment_horizontal: "center",
    max_width: width,
    max_lines: 1,
    position: [SIDE, TOP - (size - SIZE) / 2],
    anchor: [width / 2, size * 0.6],
    scale: vec2(pop, pop),
    opacity: when(frame.gte(start).and(frame.lt(end)), 1, 0),
  });
}

/** Every chunk, with a soft shadow under the lot so white text holds on bright footage. */
export function captions(): Layer {
  const lines = TRANSCRIPT.chunks.map((chunk, i) => chunkLayer(chunk, chunkEnd(i)));
  return n.shadow({
    source: n.raster_multimerge({ layers: lines }),
    radius: 24,
    opacity: 0.45,
    color: INK,
  });
}

/** A thin bar along the top that fills over the loop. */
export function progressBar(frames: number): Layer {
  return n.raster_multimerge({
    layers: [
      n.shape({
        geometry_kind: "rectangle",
        position: [0, 0],
        width: W,
        height: 7,
        fill_paint: "#FFFFFF40",
      }),
      n.shape({
        geometry_kind: "rectangle",
        position: [0, 0],
        width: tween(0, W, 0, frames - 1),
        height: 7,
        fill_paint: WHITE,
      }),
    ],
  });
}
