import {
  defineComposition,
  frame,
  inOutExpo,
  max,
  nodes as n,
  progress,
  sin,
  spring,
  vec2,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, stack } from "../components/layers.js";
import { CX, CY, INK, PAPER, W } from "../theme.js";

/** A dot that lands, breathes, and stretches into a line. */
export const open = defineComposition({
  name: "open",
  build: () => {
    const pop = spring(max(0, frame.sub(10).div(60)), 180, 13);
    const breathe = sin(frame.mul(0.11)).mul(0.1).add(1);
    const dot = pop.mul(breathe).mul(28);
    const k = inOutExpo(progress(58, 90));
    const w = max(0.01, dot.add(k.mul(W + 400)));
    const h = max(0.01, dot.mul(k.mul(-0.55).add(1)));
    const line = n.shape({
      geometry_kind: "rectangle",
      position: vec2(CX, CY).sub(vec2(w, h).div(2)),
      width: w,
      height: h,
      border_radius: h.div(2),
      fill_paint: INK,
    });
    const blurred = n.motion_blur({ samples: 12, source: line });
    return stack(bg(PAPER), shadow(blurred, { dx: 4, dy: 6, radius: 7, opacity: 0.25 }));
  },
});
