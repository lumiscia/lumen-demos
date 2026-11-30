import {
  defineComposition,
  frame,
  inOutCubic,
  nodes as n,
  progress,
  type Expr,
} from "@lumiscia/lumen-shared";
import { confetti } from "../components/confetti.js";
import { crisp } from "../components/effects.js";
import { bg, stack, type Layer, type ShapeProps } from "../components/layers.js";
import { CX, CY, INK, MINT, ORANGE, PEACH, PINK, YELLOW, type Hex } from "../theme.js";

const [R, D] = [330, 130];
const SEAT: ShapeProps = {
  geometry_kind: "ellipse",
  position: [CX - D / 2, CY - R - D / 2],
  width: D,
  height: D,
  anchor: [D / 2, D / 2 + R],
  fill_paint: "#ffffff",
};

/** `source` spun about the centre by `amount` degrees, as one flat colour. */
function arc(source: Layer, fill: Hex, amount: Expr<number>, lo: number, hi: number): Layer {
  const blurred = n.radial_blur({
    amount,
    center: [CX, CY],
    source: stack(bg("#000000"), source),
  });
  return crisp(blurred, fill, lo, hi);
}

/** Discs on a ring, spun until they join into one. */
export const spin = defineComposition({
  name: "spin",
  build: () => {
    const turn = frame.mul(2.2);
    const ring = n.shape({ ...SEAT, rotation: turn, repeat: { count: 12, rotation_offset: 30 } });
    const one = n.shape({ ...SEAT, rotation: turn.add(330) });
    const k = inOutCubic(progress(0, 36));
    return stack(
      bg(INK),
      confetti({ seed: 90, count: 30, colors: [PINK, MINT, PEACH], sizes: [8, 12, 16] }),
      arc(ring, YELLOW, k.mul(320).add(2), 0.3, 0.36),
      arc(one, ORANGE, k.mul(110).add(2), 0.09, 0.12),
    );
  },
});
