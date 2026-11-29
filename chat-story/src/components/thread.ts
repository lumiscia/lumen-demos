import {
  ceil,
  frame,
  max,
  nodes as n,
  round,
  textHeight,
  textWidth,
  vec2,
  when,
  type Expr,
  type Num,
} from "@lumiscia/lumen-shared";
import { resolve, type Length } from "../lib/length.js";
import { neg, point, sum } from "../lib/num.js";
import { layout, type Slot } from "../lib/thread.js";
import {
  BOTTOM,
  CELL,
  CLIP,
  CLIP_H,
  CLIP_W,
  PAD,
  SIDE,
  TEXT,
  TEXT_MAX,
  TYPING,
} from "../metrics.js";
import type { Message } from "../story.js";
import { FONT, INK, W } from "../theme.js";
import { glide, pop } from "../timing.js";
import { KIND, type Bubble, type Raster } from "./bubbles.js";
import { clipArt } from "./clip.js";

/** Passes of the story on screen at once: enough that the oldest has left the top by the loop's end. */
const PASSES = 3;

interface Measured {
  readonly width: Expr<number>;
  /** Its lines at the thread's line height. */
  readonly height: Expr<number>;
}

/** A message's text as the engine lays it out, at its default line height of 1.2 times the size. */
function measure(text: string): Measured {
  const lines = round(textHeight(text, TEXT.size, TEXT_MAX, FONT).div(1.2 * TEXT.size));
  return { width: textWidth(text, TEXT.size, TEXT_MAX, FONT), height: lines.mul(TEXT.line) };
}

const snap = (value: Expr<number>): Expr<number> => ceil(value.div(CELL)).mul(CELL);

export interface Thread {
  readonly bubbles: readonly Bubble[];
  /** The words and the clip, which sit over the bubbles. */
  readonly layers: readonly Raster[];
}

/** The story scrolling up pass after pass, each bubble popping in as its message arrives. */
export function thread(story: readonly Message[]): Thread {
  const sizes = story.map((message) =>
    message.text === undefined ? undefined : measure(message.text),
  );
  const heights = sizes.map((size) => size?.height);
  const length = (value: Length): Num => resolve(value, heights);
  const { slots, start, changes } = layout(story, PASSES);

  const bottom = glide(
    length(start),
    changes.map((change) => ({ at: change.at, by: length(change.by) })),
  );
  const offset = sum(BOTTOM, neg(typeof bottom === "number" ? bottom : round(bottom)));
  const screenTop = (slot: Slot): Num => sum(length(slot.top), offset);
  const grown = (slot: Slot): Num => (slot.pass < 0 ? 1 : pop(slot.message.at));

  const bubbles: Bubble[] = [];
  const layers: Raster[] = [];
  const art = clipArt();

  for (const slot of slots) {
    const { message } = slot;
    const side = message.from === "me" ? 1 : -1;
    const size = sizes[slot.index];
    const y = screenTop(slot);
    const grow = grown(slot);

    if (message.typing !== undefined && slot.pass === 0) {
      const typing = pop(message.typing);
      bubbles.push({
        x: SIDE,
        y,
        width: TYPING.width,
        height: TYPING.height,
        grow: when(frame.lt(message.at), typing, 0),
        side,
        lit: false,
        kind: KIND.typing,
      });
    }

    if (size === undefined) {
      const width = CLIP_W + 2 * CLIP.frame;
      const height = CLIP_H + 2 * CLIP.frame;
      bubbles.push({ x: SIDE, y, width, height, grow, side, lit: false, kind: KIND.clip });
      const cells = (full: number): Num =>
        typeof grow === "number"
          ? full - 2 * CLIP.frame
          : max(CELL, snap(grow.mul(full)).sub(2 * CLIP.frame));
      const shownW = cells(width);
      const shownH = cells(height);
      const place = sum(y, height, -CLIP.frame, neg(shownH));
      layers.push(
        n.resize({
          source: art,
          x: SIDE + CLIP.frame,
          y: slot.pass < 0 ? place : when(frame.lt(message.at), -4 * height, place),
          width: shownW,
          height: shownH,
        }),
      );
      continue;
    }

    const width = snap(size.width.add(2 * PAD.x));
    const height = size.height.add(2 * PAD.y);
    const x = side > 0 ? width.mul(-1).add(W - SIDE) : SIDE;
    bubbles.push({ x, y, width, height, grow, side, lit: side > 0, kind: KIND.text });

    const textX = sum(x, round(width.sub(size.width).mul(0.5)));
    const textY = sum(y, PAD.y);
    const cornerX = side > 0 ? W - SIDE : SIDE;
    layers.push(
      n.text({
        content: message.text ?? "",
        font_family: FONT,
        font_weight: TEXT.weight,
        font_size: TEXT.size,
        line_height: TEXT.line,
        max_width: TEXT_MAX,
        color: INK,
        position: point(textX, textY),
        ...(typeof grow === "number"
          ? {}
          : {
              anchor: point(sum(cornerX, neg(textX)), sum(y, height, neg(textY))),
              scale: vec2(grow, grow),
            }),
      }),
    );
  }
  return { bubbles, layers };
}
