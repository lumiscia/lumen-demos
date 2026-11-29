import {
  defineComposition,
  fract,
  frame,
  max,
  nodes as n,
  pow,
  sin,
  vec2,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, disc, stack } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, RED, YELLOW } from "../theme.js";

const COLORS = [RED, PAPER, FOREST, YELLOW];
const [RINGS, SPOKES] = [7, 16];

/** Flying through rings of dashes that grow as they pass. */
export const burst = defineComposition({
  name: "burst",
  build: () => {
    const dashes = Array.from({ length: RINGS }, (_, j) => {
      const u = fract(frame.div(34).add(fixed(j / RINGS, 3)));
      const rad = pow(44, u).mul(40);
      const [w, h] = [max(1, rad.mul(0.3)), max(1, rad.mul(0.06))];
      return n.shape({
        geometry_kind: "rectangle",
        position: vec2(rad.add(CX), h.div(-2).add(CY)),
        width: w,
        height: h,
        border_radius: h.div(2),
        anchor: vec2(rad.mul(-1), h.div(2)),
        rotation: j * 9,
        fill_paint: COLORS[j % 4]!,
        opacity: u.mul(8).clamp(0, 1),
        repeat: { count: SPOKES, rotation_offset: 360 / SPOKES },
      });
    });
    const pulse = sin(frame.mul(0.4)).mul(0.25).add(1);
    const core = disc(CX, CY, 60, ORANGE, { scale: vec2(1, 1).mul(pulse) });
    return stack(
      bg(PINK),
      shadow(stack(...dashes, core), { dx: 4, dy: 6, radius: 7, opacity: 0.25 }),
    );
  },
});
