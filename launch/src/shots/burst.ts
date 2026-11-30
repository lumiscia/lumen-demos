import {
  defineComposition,
  fract,
  frame,
  instance,
  nodes as n,
  pow,
  sin,
  vec2,
} from "@lumiscia/lumen-sdk";
import { circle, fill, group, LOW, rect, render, shadowed } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, RED, YELLOW } from "../theme.js";

const COLORS = [RED, PAPER, FOREST, YELLOW];
const [RINGS, SPOKES] = [7, 16];
/** A dash's distance from the centre at scale 1; its length and thickness scale with it. */
const REACH = 100;

/** Flying through rings of dashes that grow as they pass. */
export const burst = defineComposition({
  name: "burst",
  build: () => {
    const dash = rect(CX + REACH, CY - REACH * 0.03, REACH * 0.3, REACH * 0.06, {
      border_radius: REACH * 0.03,
    });
    const rings = Array.from({ length: RINGS }, (_, j) => {
      const u = fract(frame.div(34).add(j / RINGS));
      const spokes = n.instance_2d({
        drawing: fill(dash, COLORS[j % COLORS.length]!, { opacity: u.mul(8).clamp(0, 1) }),
        count: SPOKES,
        anchor: [CX, CY],
        rotation: instance.mul(360 / SPOKES).add(j * 9),
      });
      const reach = pow(44, u).mul(40 / REACH);
      return n.merge_2d({ drawings: [spokes], anchor: [CX, CY], scale: vec2(reach, reach) });
    });
    const pulse = sin(frame.mul(0.4)).mul(0.25).add(1);
    const core = fill(circle(CX, CY, 60, { scale: vec2(pulse, pulse) }), ORANGE);
    return stack(bg(PINK), render(shadowed(group(...rings, core), LOW)));
  },
});
