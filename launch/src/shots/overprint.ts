import {
  defineComposition,
  expressions as e,
  nodes as n,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-shared";
import { fill, render, stroke, type Geometry, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { CX, CY, INK, PAPER, PINK, YELLOW } from "../theme.js";

const D = 680;

/** A disc's left edge, flying in from `side` and settling just off centre. */
const flight = (side: -1 | 1, delay: number) =>
  e
    .spring(e.max(0, e.frame.sub(delay).div(60)), 150, 11)
    .mul(-side * 1300)
    .add(CX + side * 1500 - D / 2)
    .sub(e.frame.mul(side * 0.8));

const disc = (left: Expr<number>, top: number): Geometry =>
  n.shape_2d({ geometry_kind: "ellipse", position: e.vec2(left, top), width: D, height: D });

/** Ink of `color` printed over `base`, darkening it where they overlap. */
const print = (base: Raster, ink: Geometry, color: HexColor): Raster =>
  n.merge({ base, overlay: render(fill(ink, color)), blend_mode: "multiply" });

function scene(): Raster {
  const [a, b] = [flight(-1, -2), flight(1, 4)];
  const top = CY - D / 2;
  const printed = print(print(bg(PAPER), disc(a, top - 40), YELLOW), disc(b, top + 40), PINK);
  // The keylines sit a little off their inks, as a misregistered print does.
  const keylines = render(
    stroke(disc(a.add(14), top - 52), INK, 4),
    stroke(disc(b.sub(12), top + 54), INK, 4),
  );
  return n.motion_blur({ samples: 8, source: stack(printed, keylines) });
}

/** Two inks crossing: where yellow prints over pink, the brand orange appears. */
export const overprint = defineComposition({ name: "overprint", root: scene() });
