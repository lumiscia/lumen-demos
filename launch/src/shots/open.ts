import { defineComposition, expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { fill, LOW, render, shadowed, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, INK, PAPER, W } from "../theme.js";

function scene(): Raster {
  const pop = e.spring(e.max(0, e.frame.sub(10).div(60)), 180, 13);
  const breathe = e.sin(e.frame.mul(0.11)).mul(0.1).add(1);
  const dot = pop.mul(breathe).mul(28);
  const stretch = e.tween(0, 1, 58, 32, "in_out_expo");
  const w = dot.add(stretch.mul(W + 400));
  const h = dot.mul(stretch.mul(-0.55).add(1));
  const line = n.shape_2d({
    position: e.vec2(CX, CY).sub(e.vec2(w, h).div(2)),
    width: w,
    height: h,
    border_radius: h.div(2),
  });
  return stack(
    bg(PAPER),
    n.motion_blur({ samples: 12, source: render(shadowed(fill(line, INK), LOW)) }),
  );
}

/** A dot that lands, breathes, and stretches into a line. */
export const open = defineComposition({ name: "open", root: scene() });
