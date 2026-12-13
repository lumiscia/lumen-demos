import {
  expressions as e,
  nodes as n,
  type Expr,
  type NodeValue,
  type Num,
} from "@lumiscia/lumen-shared";
import { neg, sum } from "./lib/num.js";
import { BOTTOM, CELL, CLIP, GAP, PAD, SIDE, TEXT_MAX, TEXT_SIZE, TYPING } from "./metrics.js";
import { glide, type Shift } from "./motion.js";
import type { Message } from "./story.js";
import { FONT, W } from "./theme.js";

export type Glyphs = NodeValue<"geometry">;

/** Which side of the thread a bubble sits on, and its tail with it: -1 left, 1 right. */
export type Side = -1 | 1;

/** A bubble's full size and place in the thread, whose y runs down from the top of a pass. */
export interface Box {
  readonly x: Num;
  readonly top: Num;
  readonly width: Num;
  readonly height: Num;
}

export interface PlacedMessage {
  readonly message: Message;
  readonly side: Side;
  readonly bubble: Box;
  /** Where its typing bubble sits, for a message typed before it is sent. */
  readonly typing?: Box;
  /** Its words, for a message with words: the text laid out, and the top left it is drawn at. */
  readonly words?: { readonly glyphs: Glyphs; readonly x: Num; readonly y: Num };
}

/**
 * The story laid out as one pass of the thread. Passes repeat `period` apart, so the loop's own
 * pass arrives under the one before it, and the thread has scrolled one period when it comes round.
 */
export interface Thread {
  readonly messages: readonly PlacedMessage[];
  readonly period: Num;
  /** Where the top of the loop's own pass is on the frame: it scrolls up as messages arrive. */
  readonly offset: Expr<number>;
}

const gap = (a: Message, b: Message): number => (a.from === b.from ? GAP.same : GAP.change);

/** `value` rounded up to whole cells, past the float noise of a measured length. */
const cells = (value: Expr<number>): Expr<number> => e.ceil(value.div(CELL).sub(1e-3)).mul(CELL);

/** Left edge of a bubble `width` wide on `side`. */
const leftEdge = (side: Side, width: Num): Num => (side < 0 ? SIDE : sum(W - SIDE, neg(width)));

const CLIP_SIZE = {
  width: (CLIP.cols + 2 * CLIP.frame) * CELL,
  height: (CLIP.rows + 2 * CLIP.frame) * CELL,
} as const;

/** A bubble sized to its words, as the engine measures the node that draws them, or to the clip. */
function place(message: Message, side: Side, top: Num): Omit<PlacedMessage, "message" | "side"> {
  if (message.text === undefined) {
    return { bubble: { x: leftEdge(side, CLIP_SIZE.width), top, ...CLIP_SIZE } };
  }
  const glyphs = n.text_2d({
    content: message.text,
    font_family: FONT,
    font_size: TEXT_SIZE,
    max_width: TEXT_MAX,
  });
  const textW = e.text_width(glyphs);
  const width = cells(textW.add(2 * PAD.x));
  const height = cells(e.text_height(glyphs).add(2 * PAD.y));
  const x = leftEdge(side, width);
  return {
    bubble: { x, top, width, height },
    words: { glyphs, x: sum(x, width.sub(textW).div(2)), y: sum(top, PAD.y) },
  };
}

/** The story stacked into one pass, and the thread's scroll as each bubble makes room for itself. */
export function layoutThread(story: readonly Message[]): Thread {
  const first = story[0];
  const last = story.at(-1);
  if (first === undefined || last === undefined) throw new Error("The story has no messages.");

  // The bottom of the last bubble placed, starting from the pass before.
  let end: Num = -gap(last, first);
  let previous = last;
  const shifts: Shift[] = [];
  const messages = story.map((message): PlacedMessage => {
    const space = gap(previous, message);
    const side: Side = message.from === "me" ? 1 : -1;
    const top = sum(end, space);
    const placed = place(message, side, top);
    const { height } = placed.bubble;
    let typing: Box | undefined;
    if (message.typing === undefined) {
      shifts.push({ at: message.at, by: sum(space, height) });
    } else {
      typing = { x: leftEdge(side, TYPING.width), top, ...TYPING };
      shifts.push({ at: message.typing, by: space + TYPING.height });
      shifts.push({ at: message.at, by: sum(height, -TYPING.height) });
    }
    end = sum(top, height);
    previous = message;
    return { message, side, ...placed, ...(typing === undefined ? {} : { typing }) };
  });

  const bottom = glide(-gap(last, first), shifts);
  return {
    messages,
    period: sum(end, gap(last, first)),
    offset: e.round(bottom).mul(-1).add(BOTTOM),
  };
}
