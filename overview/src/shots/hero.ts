import { ease, frame, round, tween } from "@lumiscia/lumen-shared";

import { NEAR, PUSH, PX, PY, finished } from "../components/finished.js";
import { black, show, stack } from "../components/layers.js";
import { move, punch } from "../components/motion.js";
import { label, type LabelOptions } from "../components/text.js";
import { M, RIGHT, W, WHITE } from "../theme.js";
import { hitFrames } from "../timing.js";
import type { Shot } from "./shot.js";

/** A readout that fades in on frame `at`. */
function mark(at: number, options: Omit<LabelOptions, "x">) {
  return show(label({ x: M, size: 24, ...options }), tween(0, 1, at, 8));
}

/** The picture alone, large and clean, for the first time. */
export const hero: Shot = {
  name: "hero",
  sixteenths: 16,
  build(t) {
    const go = (from: number, to: number) => tween(from, to, 0, 14, ease.outExpo);
    const centred = move(finished(t), {
      pivot: [PX, PY],
      x: go(0, W / 2 - PX),
      scale: go(1, NEAR),
      blur: 180,
    });
    const pushed = move(centred, { scale: tween(1, PUSH, 0, t.frames) });
    return stack(
      black(),
      punch(pushed, hitFrames(t, 7), 0.035),
      mark(14, { content: "media_output   1920 × 1080   60 fps", baseline: 84 }),
      mark(18, { content: "motion_blur 200°", baseline: 84, ...RIGHT }),
      mark(22, { content: "frame", baseline: 1020 }),
      show(
        label({
          content: round(frame.add(t.start)),
          x: M + 96,
          baseline: 1020,
          color: WHITE,
          size: 24,
        }),
        tween(0, 1, 22, 8),
      ),
    );
  },
};
