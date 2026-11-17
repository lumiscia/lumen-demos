import { cos, frame, nodes as n, vec2, type Expr, type Num } from "@lumiscia/lumen-shared";

import { neg, point, sum } from "../lib/num.js";
import { BEAT, PT, UI, type Hex } from "../theme.js";
import type { Layer } from "./bubble.js";
import { BUBBLE, SIDE, TYPING } from "./metrics.js";

export interface TypingOptions {
  readonly top: Num;
  /** 0 to 1 as it grows in from its tail corner. */
  readonly grow: Expr<number>;
}

/** 0 to 1 and back once a beat, peaking `lag` beats after it. */
const wave = (lag: number): Expr<number> =>
  cos(
    frame
      .div(BEAT)
      .sub(lag)
      .mul(2 * Math.PI),
  )
    .mul(0.5)
    .add(0.5);

/** The incoming typing indicator: a bubble of three pulsing dots, with two puffs for a tail. */
export function typing({ top, grow }: TypingOptions): Layer[] {
  const bottom = sum(top, TYPING.height);
  const scale = vec2(grow, grow);
  const disc = (cx: Num, cy: Num, diameter: number, paint: Hex, extra = {}) => {
    const x = sum(cx, -diameter / 2);
    const y = sum(cy, -diameter / 2);
    return n.shape({
      geometry_kind: "ellipse",
      position: point(x, y),
      width: diameter,
      height: diameter,
      fill_paint: paint,
      anchor: point(sum(SIDE, neg(x)), sum(bottom, neg(y))),
      scale,
      ...extra,
    });
  };
  const middle = sum(top, TYPING.height / 2);
  const dots = [0, 1, 2].map((k) => {
    const pulse = wave(k / 6);
    return disc(
      SIDE + TYPING.width / 2 + (k - 1) * TYPING.step,
      sum(middle, pulse.mul(-0.22 * TYPING.dot)),
      TYPING.dot,
      UI.dots,
      { opacity: pulse.mul(0.6).add(0.4) },
    );
  });
  return [
    disc(SIDE - 3.6 * PT, sum(bottom, 2.4 * PT), 3.6 * PT, UI.incoming),
    disc(SIDE + 0.6 * PT, sum(bottom, -1.8 * PT), 7.4 * PT, UI.incoming),
    n.shape({
      geometry_kind: "rectangle",
      position: point(SIDE, top),
      width: TYPING.width,
      height: TYPING.height,
      border_radius: BUBBLE.radius,
      fill_paint: UI.incoming,
      anchor: [0, TYPING.height],
      scale,
    }),
    ...dots,
  ];
}
