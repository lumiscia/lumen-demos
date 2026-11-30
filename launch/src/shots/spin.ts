import {
  defineComposition,
  frame,
  inOutCubic,
  instance,
  nodes as n,
  progress,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-sdk";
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

/** Discs on a ring, spun until they join into one. */
export const spin = defineComposition({
  name: "spin",
  build: () => {
    const turn = frame.mul(2.2);
    const seat = fill(circle(CX, CY - R, D), WHITE);
    const ring = n.instance_2d({
      drawing: seat,
      count: SEATS,
      anchor: [CX, CY],
      rotation: instance.mul(360 / SEATS).add(turn),
    });
    const one = n.merge_2d({
      drawings: [seat],
      anchor: [CX, CY],
      rotation: turn.add(360 - 360 / SEATS),
    });
    const k = inOutCubic(progress(0, 36));
    return stack(
      bg(INK),
      render(confetti({ seed: 90, count: 30, colors: [PINK, MINT, PEACH], sizes: [8, 16] })),
      spun(ring, YELLOW, k.mul(320).add(2), 0.3, 0.36),
      spun(one, ORANGE, k.mul(110).add(2), 0.09, 0.12),
    );
  },
});
