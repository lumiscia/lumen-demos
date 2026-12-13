import {
  defineComposition,
  expressions as e,
  nodes as n,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-shared";
import { confetti } from "../components/confetti.js";
import { circle, fill, render, type Drawing, type Raster } from "../components/draw.js";
import { bg, crisp, stack } from "../components/raster.js";
import { BLACK, CX, CY, INK, MINT, ORANGE, PEACH, PINK, WHITE, YELLOW } from "../theme.js";

/** The ring's radius, the discs' diameter and how many sit on it. */
const [R, D, SEATS] = [330, 130, 12];

/** `discs` spun about the centre by `amount` degrees, as one flat colour. */
function spun(
  discs: Drawing,
  color: HexColor,
  amount: Expr<number>,
  lo: number,
  hi: number,
): Raster {
  const blurred = n.radial_blur({
    amount,
    center: [CX, CY],
    source: stack(bg(BLACK), render(discs)),
  });
  return crisp(blurred, color, lo, hi);
}

function scene(): Raster {
  const turn = e.frame.mul(2.2);
  const seat = fill(circle(CX, CY - R, D), WHITE);
  const ring = n.instance_2d({
    drawing: seat,
    count: SEATS,
    anchor: [CX, CY],
    rotation: e.instance.mul(360 / SEATS).add(turn),
  });
  const one = n.merge_2d({
    drawings: [seat],
    anchor: [CX, CY],
    rotation: turn.add(360 - 360 / SEATS),
  });
  return stack(
    bg(INK),
    render(confetti({ seed: 90, count: 30, colors: [PINK, MINT, PEACH], sizes: [8, 16] })),
    spun(ring, YELLOW, e.tween(2, 322, 0, 36, "in_out_cubic"), 0.3, 0.36),
    spun(one, ORANGE, e.tween(2, 112, 0, 36, "in_out_cubic"), 0.09, 0.12),
  );
}

/** Discs on a ring, spun until they join into one. */
export const spin = defineComposition({ name: "spin", root: scene() });
