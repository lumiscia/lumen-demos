import {
  defineComposition,
  frame,
  inOutCubic,
  instance,
  nodes as n,
  progress,
} from "@lumiscia/lumen-sdk";
import { circle, fill, render, stroke } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, FOREST, MINT, ORANGE, YELLOW } from "../theme.js";

const [RING_W, RING_H, GAP, COUNT] = [600, 380, 64, 72];

/** One ellipse fanned into a guilloche rosette. */
export const rosette = defineComposition({
  name: "rosette",
  build: () => {
    const step = inOutCubic(progress(4, 124)).mul(5).add(progress(110, 230).mul(0.6));
    const turn = frame.mul(0.5).sub(90);
    // An ellipse beside the centre, so turning it about the centre sweeps it round.
    const ring = n.shape_2d({
      geometry_kind: "ellipse",
      position: [CX + GAP, CY - RING_H / 2],
      width: RING_W,
      height: RING_H,
    });
    const fan = n.instance_2d({
      drawing: stroke(ring, MINT, 3),
      count: COUNT,
      anchor: [CX, CY],
      rotation: step.mul(instance).add(turn),
    });
    const lead = n.merge_2d({
      drawings: [stroke(ring, YELLOW, 8)],
      anchor: [CX, CY],
      rotation: step.mul(COUNT - 1).add(turn),
    });
    return stack(bg(FOREST), render(fan, lead, fill(circle(CX, CY, 46), ORANGE)));
  },
});
