import {
  defineComposition,
  frame,
  max,
  nodes as n,
  spring,
  vec2,
  type Expr,
} from "@lumiscia/lumen-shared";
import { bg, stack, type ShapeProps } from "../components/layers.js";
import { CX, CY, INK, PAPER, PINK, YELLOW, type Hex } from "../theme.js";

const D = 680;
const DISC: ShapeProps = { geometry_kind: "ellipse", width: D, height: D, motion_blur: 180 };

/** A disc's left edge, flying in from `side` and settling just off centre. */
const flight = (side: -1 | 1, delay: number) =>
  spring(max(0, frame.sub(delay).div(60)), 150, 11)
    .mul(-side * 1300)
    .add(CX + side * 1500)
    .sub(frame.mul(side * 0.8))
    .sub(D / 2);

/** Two inks crossing: where yellow prints over pink, the brand orange appears. */
export const overprint = defineComposition({
  name: "overprint",
  build: () => {
    const [a, b] = [flight(-1, -2), flight(1, 4)];
    const ink = (x: Expr<number>, dy: number, fill: Hex) =>
      n.shape({ ...DISC, position: vec2(x, CY - D / 2 + dy), fill_paint: fill });
    const keyline = (x: Expr<number>, y: number) =>
      n.shape({
        ...DISC,
        position: vec2(x, y),
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: INK,
        stroke_width: 4,
      });
    const printed = n.merge({
      base: n.merge({ base: bg(PAPER), overlay: ink(a, -40, YELLOW), blend_mode: "multiply" }),
      overlay: ink(b, 40, PINK),
      blend_mode: "multiply",
    });
    return stack(printed, keyline(a.add(14), CY - D / 2 - 52), keyline(b.sub(12), CY - D / 2 + 54));
  },
});
