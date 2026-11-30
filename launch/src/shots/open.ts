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
} from "@lumiscia/lumen-sdk";
import { fill, LOW, render, shadowed } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, INK, PAPER, W } from "../theme.js";

/** A dot that lands, breathes, and stretches into a line. */
export const open = defineComposition({
  name: "open",
  build: () => {
    const pop = spring(max(0, frame.sub(10).div(60)), 180, 13);
    const breathe = sin(frame.mul(0.11)).mul(0.1).add(1);
    const dot = pop.mul(breathe).mul(28);
    const stretch = inOutExpo(progress(58, 90));
    const w = dot.add(stretch.mul(W + 400));
    const h = dot.mul(stretch.mul(-0.55).add(1));
    const line = n.shape_2d({
      position: vec2(CX, CY).sub(vec2(w, h).div(2)),
      width: w,
      height: h,
      border_radius: h.div(2),
    });
    return stack(
      bg(PAPER),
      n.motion_blur({ samples: 12, source: render(shadowed(fill(line, INK), LOW)) }),
    );
  },
});
