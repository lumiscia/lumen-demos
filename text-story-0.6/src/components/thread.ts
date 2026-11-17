import { max, nodes as n, type Expr, type Num } from "@lumiscia/lumen-shared";

import { resolve, type Length } from "../lib/length.js";
import { neg, point, sum } from "../lib/num.js";
import {
  arrival,
  grouped,
  states,
  superseded,
  tracks,
  typingFrom,
  type Key,
  type State,
} from "../lib/thread.js";
import type { Story } from "../story.js";
import { SANS, UI, W } from "../theme.js";
import { BLOOM, drift, ramp } from "../timing.js";
import { bubble, type Layer } from "./bubble.js";
import { measure } from "./measure.js";
import { BUBBLE, SIDE, SMALL, SPACING, VIEW } from "./metrics.js";
import { typing } from "./typing.js";

/** Frames a bubble takes to grow in, and the thread to settle around it. */
const GROW = 22;
const SETTLE = 26;

export interface Thread {
  /** The thread as it shows on the screen, scrolled and cut to the band between bars. */
  readonly layer: Layer;
  /** Where the middle of message `i`'s bubble is on the screen once the thread has settled. */
  readonly settled: (i: number) => readonly [Num, Num];
}

const VIEW_HEIGHT = VIEW.bottom - VIEW.top;

/** The messages stacked and scrolled as they arrive, each laid out to its measured text. */
export function thread(story: Story): Thread {
  const { messages } = story;
  const sizes = messages.map((message) => measure(message.text));
  const heights = sizes.map((size) => size.height);
  const length = (value: Length): Num => resolve(value, heights);
  const layout = states(messages, SPACING);
  const placed = tracks(layout);

  const top = (key: Key): Num => {
    const track = placed.get(key);
    if (track === undefined) throw new Error(`\`${key}\` never shows in the thread.`);
    const shifts = track.shifts.map((shift) => ({
      at: shift.at,
      by: length(shift.by),
      frames: SETTLE,
    }));
    return drift(length(track.base), shifts);
  };

  const overflow = (state: State): Num => {
    const height = length(state.height);
    return typeof height === "number"
      ? Math.max(0, height - VIEW_HEIGHT)
      : max(0, height.sub(VIEW_HEIGHT));
  };
  const first = layout[0];
  const last = layout.at(-1);
  if (first === undefined || last === undefined) throw new Error("The story has no layout.");
  const scroll = drift(
    overflow(first),
    layout.slice(1).map((state, i) => {
      const before = layout[i] ?? first;
      return { at: state.at, by: sum(overflow(state), neg(overflow(before))), frames: SETTLE };
    }),
  );

  const stamp = n.text({
    content: [
      { text: story.day, font_weight: 600 },
      { text: ` ${story.time}`, font_weight: 400 },
    ],
    font_family: SANS,
    font_size: SMALL.size,
    color: UI.meta,
    position: point(0, top("stamp")),
    max_width: W,
    alignment_horizontal: "center",
  });

  const labels = messages.flatMap((message, i) => {
    if (message.from !== "me") return [];
    const shown = arrival(message) + 10;
    const gone = superseded(messages, i);
    const leave = gone === undefined ? 0 : ramp(gone, 18);
    const show = ramp(shown, 24, BLOOM);
    const lift = show.oneMinus().mul(-0.9 * SMALL.line);
    const box = 400;
    return [
      n.text({
        content: "Delivered",
        font_family: SANS,
        font_weight: 500,
        font_size: SMALL.size,
        color: UI.meta,
        position: point(W - SIDE - 0.4 * BUBBLE.padX - box, sum(top(`delivered:${i}`), 6, lift)),
        max_width: box,
        alignment_horizontal: "right",
        opacity: typeof leave === "number" ? show : show.mul(leave.oneMinus()),
      }),
    ];
  });

  const bubbles = messages.flatMap((message, i) => {
    const size = sizes[i];
    if (size === undefined) return [];
    const next = grouped(messages, i);
    return bubble({
      from: message.from,
      text: message.text,
      size,
      top: top(`bubble:${i}`),
      grow: ramp(arrival(message), GROW, BLOOM),
      tail: next === undefined ? 1 : ramp(next, 16).oneMinus(),
    });
  });

  const indicators = messages.flatMap((message, i) => {
    const from = typingFrom(message);
    if (from === undefined) return [];
    const grow: Expr<number> = ramp(from + GROW / 2, GROW, BLOOM).mul(
      ramp(arrival(message), 16).oneMinus(),
    );
    return typing({ top: top(`typing:${i}`), grow });
  });

  const content = n.raster_multimerge({ layers: [stamp, ...labels, ...indicators, ...bubbles] });
  const scrolled = n.transform({ translate_y: sum(VIEW.top, neg(scroll)), source: content });
  const layer = n.crop({ x: 0, y: VIEW.top, width: W, height: VIEW_HEIGHT, source: scrolled });

  const settled = (i: number): readonly [Num, Num] => {
    const size = sizes[i];
    const message = messages[i];
    const place = last.tops.get(`bubble:${i}`);
    if (size === undefined || message === undefined || place === undefined) {
      throw new Error(`Message ${i} is not in the thread.`);
    }
    const half = size.width.add(2 * BUBBLE.padX).mul(0.5);
    const x = message.from === "me" ? half.mul(-1).add(W - SIDE) : half.add(SIDE);
    const y = sum(length(place), size.height.mul(0.5), BUBBLE.padY, VIEW.top, neg(overflow(last)));
    return [x, y];
  };

  return { layer, settled };
}
