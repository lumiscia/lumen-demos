import { CLIP_H, CLIP, GAP, PAD, TYPING } from "../metrics.js";
import type { Message } from "../story.js";
import { measured, minus, plus, px, repeat, type Length } from "./length.js";

/** A bubble of one pass of the story: where its top is in the thread, and how tall it is. */
export interface Slot {
  readonly message: Message;
  /** Its place in the story, which also indexes its measured text. */
  readonly index: number;
  /** Which pass of the story: the loop's own is 0, and those before it have all arrived. */
  readonly pass: number;
  readonly top: Length;
  readonly height: Length;
}

/** The thread's bottom from a frame on. */
export interface Change {
  readonly at: number;
  readonly by: Length;
}

export interface Layout {
  readonly slots: readonly Slot[];
  /** The bottom of the thread at frame 0, and each time it grows. */
  readonly start: Length;
  readonly changes: readonly Change[];
}

const gap = (a: Message, b: Message): number => (a.from === b.from ? GAP.same : GAP.change);

/** A text bubble's height is its measured lines and its padding; the clip's is fixed. */
const heightOf = (message: Message, index: number): Length =>
  message.text === undefined ? px(CLIP_H + 2 * CLIP.frame) : plus(px(2 * PAD.y), measured(index));

/**
 * The story stacked pass after pass, so that the loop's own pass arrives under those before it.
 * Thread y runs down from the top of the loop's pass; a pass is `period` tall with the gap to the
 * next one, so the thread has grown by one period when the loop comes round.
 */
export function layout(story: readonly Message[], passes: number): Layout {
  const first = story[0];
  const last = story.at(-1);
  if (first === undefined || last === undefined) throw new Error("The story has no messages.");

  let y = px(0);
  const tops = story.map((message, i) => {
    const previous = story[i - 1];
    if (previous !== undefined) y = plus(y, px(gap(previous, message)));
    const top = y;
    y = plus(y, heightOf(message, i));
    return top;
  });
  const period = plus(y, px(gap(last, first)));

  const slots = Array.from({ length: passes }, (_, k) => k - passes + 1).flatMap((pass) =>
    story.map((message, index) => ({
      message,
      index,
      pass,
      top: plus(tops[index] ?? px(0), repeat(period, pass)),
      height: heightOf(message, index),
    })),
  );

  const start = minus(y, period);
  let bottom = start;
  const changes: Change[] = [];
  const grow = (at: number, to: Length) => {
    changes.push({ at, by: minus(to, bottom) });
    bottom = to;
  };
  story.forEach((message, i) => {
    const top = tops[i] ?? px(0);
    if (message.typing !== undefined) grow(message.typing, plus(top, px(TYPING.height)));
    grow(message.at, plus(top, heightOf(message, i)));
  });
  return { slots, start, changes };
}
