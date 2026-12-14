import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import { FPS, type Hex } from "../theme.js";
import { petal } from "./petal.js";

export interface Drift {
  readonly count: number;
  readonly seed: number;
  readonly paint: Hex;
  /** The box the petals fill, by its least and greatest corners. */
  readonly from: Point;
  readonly to: Point;
  readonly size: number;
  /** World units a second the petals sink. */
  readonly fall: number;
}

/** Petals tumbling slowly through a box of the room, each on its own turn. */
export function drift(d: Drift, clock: Expr<number>): Scene {
  const r = (k: number) => e.random(d.seed * 31 + k, e.instance);
  const span = (k: number, a: number, b: number) =>
    r(k)
      .mul(b - a)
      .add(a);
  const t = clock.div(FPS);
  const sway = e.sin(t.mul(1.3).add(r(6).mul(6))).mul(0.25);
  const tumble = (k: number, rate: number) =>
    r(k)
      .mul(360)
      .add(
        t.mul(
          r(k + 10)
            .sub(0.5)
            .mul(rate),
        ),
      );
  const size = span(7, 0.55, 1.15);
  return n.instance_3d({
    count: d.count,
    position: e.vec3(
      span(0, d.from[0], d.to[0]).add(sway),
      span(1, d.from[1], d.to[1]).sub(t.mul(d.fall)),
      span(2, d.from[2], d.to[2]),
    ),
    rotation: e.vec3(tumble(3, 160), tumble(4, 140), tumble(5, 90)),
    scale: e.vec3(size, size, size),
    scene: petal(d.paint, d.size, d.seed),
  });
}
