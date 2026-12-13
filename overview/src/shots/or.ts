import { expressions as e } from "@lumiscia/lumen-shared";

import { cells } from "../components/cells.js";
import { black, pick, stack } from "../components/layers.js";
import { move, punch, zoom } from "../components/motion.js";
import { screen } from "../components/screen.js";
import { text } from "../components/text.js";
import { textWidth } from "../lib/fonts.js";
import { count, pulse, stepped } from "../lib/signals.js";
import { H, LARGE, MEDIUM, SMALL, W } from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

/** One word, held clean, that then comes apart into the characters of the file. */
export const or: Shot = {
  name: "or",
  sixteenths: 16,
  build(t, source) {
    const size = 880;
    const base = 852;
    const left = (W - textWidth("OR", size, 800)) / 2;
    const word = text({ content: "OR", x: left, baseline: base, size, weight: 800 });
    // It lands hard and holds; on the last beat the shot dives into the stroke of the O, so that
    // the frame ends as a full page of the file.
    const dive = beat(t, 12);
    const scale = e.moves(1.14, [
      { by: -0.14, start: 0, duration: 10, ease: "out_expo" },
      { by: 0.06, start: 10, duration: dive - 10 },
      { by: 26, start: dive, duration: t.frames - dive, ease: "in_expo" },
    ]);
    const flown = move(word, {
      pivot: [left + 0.115 * size, base - 0.355 * size],
      scale,
      blur: 180,
    });
    const breaks = [beat(t, 7), beat(t, 9), dive];
    const printed = pick(
      count(breaks),
      flown,
      cells(flown, { source, size: LARGE, mono: 1 }),
      cells(flown, { source, size: MEDIUM, mono: 1 }),
      cells(flown, {
        source,
        size: SMALL,
        mono: 1,
        scroll: e.vec2(0, e.floor(e.max(0, e.frame.sub(dive)).mul(9))),
      }),
    );
    const landed = zoom(
      punch(printed, [beat(t, 2)], 0.03, [W / 2, H / 2]),
      e.tween(0.2, 0, 0, 6, "out_cubic"),
    );
    return screen(stack(black(), landed), {
      block: [192, 54],
      mosh: pulse([beat(t, 9), dive], 3, 0.2),
      split: pulse(breaks, 4, 10),
      seed: stepped(2),
    });
  },
};
