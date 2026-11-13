import { ease, frame, mod, tween } from "@lumiscia/lumen-shared";

import { printed } from "../components/cells.js";
import { show, stack, white } from "../components/layers.js";
import { tracker } from "../components/marks.js";
import { move, punch, slam } from "../components/motion.js";
import { LEAD } from "../components/poster.js";
import { bursts, screen } from "../components/screen.js";
import { rect } from "../components/shapes.js";
import { text } from "../components/text.js";
import { fit, measure, top } from "../lib/measure.js";
import { flag, pulse, stepped } from "../lib/signals.js";
import { BLACK, FULL, HEAVY, LARGE, M, MEDIUM } from "../theme.js";
import { beat } from "../timing.js";
import type { Shot } from "./shot.js";

/** The claim, alone on white, with one mark on it. */
export const thesis: Shot = {
  name: "thesis",
  sixteenths: 16,
  build(t, source) {
    const big = Math.min(590, fit("a file.", FULL));
    const base = 880;
    const { width } = measure("a file.", big, HEAVY);
    const lock = beat(t, 4);
    const turn = beat(t, 12);
    const boxTop = base - 0.76 * big;
    const marks = show(
      move(
        tracker({
          x: M - 22,
          y: boxTop,
          width: width + 44,
          height: 0.98 * big,
          readout: `text   font_size ${big}   font_weight ${HEAVY}   x ${M}   y ${top(base, big).toFixed(0)}`,
        }),
        {
          pivot: [M + width / 2, boxTop + 0.49 * big],
          scale: tween(1.25, 1, lock, 10, ease.outExpo),
        },
      ),
      flag(frame.gte(lock)),
    );
    const line = { x: M, weight: HEAVY, color: BLACK } as const;
    const scene = stack(
      white(),
      text({ ...line, content: LEAD, baseline: 300, size: 240 }),
      text({ ...line, content: "a file.", baseline: base, size: big }),
      rect({
        x: M + width + big * 0.06,
        y: base - big * 0.72,
        width: big * 0.2,
        height: big * 0.74,
        fill: BLACK,
        opacity: flag(mod(frame, 21).lt(11)),
      }),
      marks,
    );
    const landed = punch(slam(scene, 0, { from: 1.2 }), [beat(t, 7), beat(t, 9)], 0.03);
    // On the last beat it turns to white on black, which the shots that follow stay in.
    const turned = screen(landed, {
      invert: flag(frame.gte(turn)),
      split: pulse([turn, beat(t, 14)], 4, 10),
      seed: stepped(2),
    });
    return bursts(
      turned,
      [printed(turned, source, LARGE), printed(turned, source, MEDIUM)],
      [turn, beat(t, 14)],
    );
  },
};
