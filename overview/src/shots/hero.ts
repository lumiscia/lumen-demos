import { expressions as e } from "@lumiscia/lumen-shared";

import { NEAR, PUSH, PX, PY, finished } from "../components/finished.js";
import { black, stack, type Layer } from "../components/layers.js";
import { move, punch } from "../components/motion.js";
import { label, type LabelOptions } from "../components/text.js";
import { MARGIN, RIGHT, W, WHITE } from "../theme.js";
import { hitFrames } from "../track.js";
import type { Shot } from "./shot.js";

/** A readout that fades in on frame `at`. */
function mark(at: number, options: Omit<LabelOptions, "x"> & { readonly x?: number }): Layer {
  return label({ x: MARGIN, size: 24, opacity: e.tween(0, 1, at, 8), ...options });
}

/** The picture alone, large and clean, for the first time. */
export const hero: Shot = {
  name: "hero",
  sixteenths: 16,
  build(t) {
    const go = (from: number, to: number) => e.tween(from, to, 0, 14, "out_expo");
    const centred = move(finished(t), {
      pivot: [PX, PY],
      x: go(0, W / 2 - PX),
      scale: go(1, NEAR),
      blur: 180,
    });
    const pushed = move(centred, { scale: e.tween(1, PUSH, 0, t.frames) });
    return stack(
      black(),
      punch(pushed, hitFrames(t, 7), 0.035),
      mark(14, { content: "media_output   1920 × 1080   60 fps", baseline: 84 }),
      mark(18, { content: "glow radius 44", baseline: 84, ...RIGHT }),
      mark(22, { content: "frame", baseline: 1020 }),
      mark(22, {
        content: e.round(e.frame.add(t.start)),
        x: MARGIN + 96,
        baseline: 1020,
        color: WHITE,
      }),
    );
  },
};
