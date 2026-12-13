import { expressions as e } from "@lumiscia/lumen-shared";

import { cells } from "../components/cells.js";
import { black, stack } from "../components/layers.js";
import { move } from "../components/motion.js";
import { lamp } from "../components/picture.js";
import { FRAGMENT } from "../components/claim.js";
import { LEAD, LEAD_SIZE } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { typed } from "../components/text.js";
import { offsetOf } from "../lib/source.js";
import { pulse, stepped } from "../lib/signals.js";
import { HEAVY, MARGIN, SMALL } from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

/** The quiet bar before the drums: the sentence is typed a word a beat, and the cursor waits. */
export const preroll: Shot = {
  name: "preroll",
  sixteenths: 16,
  build(t, source) {
    const second = beat(t, 4);
    const third = beat(t, 8);
    // Set a little smaller than the poster's line, which leaves room for the cursor after it.
    const size = Math.floor(LEAD_SIZE * 0.9);
    const line = typed({
      content: LEAD,
      x: MARGIN,
      baseline: 540 + 0.355 * size,
      size,
      at: [
        4,
        8,
        second,
        second + 4,
        second + 8,
        second + 12,
        second + 16,
        third - 2,
        third,
        third + 4,
      ],
      weight: HEAVY,
      blink: 10,
    });
    const page = cells(lamp(4, 0.5), {
      source,
      size: SMALL,
      offset: offsetOf(source, FRAGMENT),
      reveal: e.tween(0, 3400, 0, t.frames),
    });
    // The picture shudders harder as the bar runs out.
    const ticks = [second, third, beat(t, 12), beat(t, 13), beat(t, 14), beat(t, 15)];
    const whole = screen(stack(black(), page, line), {
      tear: pulse(ticks, 3, 0.22),
      band: 10,
      slide: 170,
      split: pulse(ticks, 4, 9),
      scan: 0.08,
      seed: stepped(2),
    });
    return move(whole, {
      scale: e.moves(1, [
        { by: 0.03, start: 0, duration: t.frames },
        { by: 0.12, start: t.frames - 6, duration: 6, ease: "in_expo" },
      ]),
    });
  },
};
