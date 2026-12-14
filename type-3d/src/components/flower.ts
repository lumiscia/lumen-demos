import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { LANDING, table } from "../lib/motion.js";
import type { Scene } from "../lib/nodes.js";
import { add, turn, type Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import { disc, petal } from "./petal.js";
import { wayOut } from "./way-out.js";

/** Frames a petal takes to open. */
const GROW = 36;

export interface Flower {
  readonly centre: Point;
  /** Petal colours: the outer ring, the inner ring and the core. */
  readonly paint: readonly [Hex, Hex, Hex];
  /** Pitch and yaw that turn the flower's face from +Z. */
  readonly facing: readonly [number, number];
  /** Petal length. */
  readonly size: number;
  /** How far each petal leans out of the flower's plane toward its front, in degrees. */
  readonly cup: number;
  /** Turns of the outer petals about the centre, in degrees. */
  readonly outer: readonly number[];
  /** Turn of the odd outer petal, opening last, which is the way out. */
  readonly odd: number;
  /** Turns of the smaller petals in front, which leave the odd one clear. */
  readonly inner: readonly number[];
  /** The flower's turn about its centre on frame 0, and degrees it turns a frame. */
  readonly spin: readonly [number, number];
  /** Frame the first petal starts to open on, and frames from one petal to the next. */
  readonly open: number;
  readonly stagger: number;
}

/** The middle of the odd petal and the way its face points, in the scene, on frame `t`. */
export function oddPetal(f: Flower, t: number): { centre: Point; normal: Point } {
  const spin = f.spin[0] + f.spin[1] * t;
  const place = (p: Point) =>
    add(f.centre, turn(turn(turn(p, [f.cup, 0, 0]), [0, 0, f.odd]), [...f.facing, spin]));
  const centre = place([0, f.size / 2, 0]);
  return { centre, normal: add(place([0, f.size / 2, 1]), centre, -1) };
}

/**
 * Petals opening one after another about a core as the flower turns, the odd one last. Each ring
 * alternates two sheets, so neighbouring petals are creased differently.
 */
export function flower(f: Flower, clock: Expr<number>): Scene {
  const [outer, inner, core] = f.paint;
  const opened = (from: Expr<number>) =>
    e.keyframes(from, e.key(f.open, 0, LANDING), e.key(f.open + GROW, 1));
  const ring = (
    paint: Hex,
    size: number,
    cup: number,
    turns: readonly number[],
    late: number,
    z: number,
  ): Scene[] =>
    [0, 1].map((variant) => {
      const own = turns.filter((_, i) => i % 2 === variant);
      const grown = opened(clock.sub(e.instance.mul(2).add(variant).mul(f.stagger).add(late)));
      return n.instance_3d({
        count: own.length,
        rotation: e.vec3(0, 0, table(e.instance, own)),
        scale: e.vec3(grown, grown, grown),
        scene: n.merge_3d({
          position: [0, 0, z],
          rotation: [cup, 0, 0],
          objects: [petal(paint, size, variant + size)],
        }),
      });
    });
  const count = f.outer.length;
  const last = opened(clock.sub(count * f.stagger));
  const odd = n.merge_3d({
    rotation: [0, 0, f.odd],
    scale: e.vec3(last, last, last),
    objects: [n.merge_3d({ rotation: [f.cup, 0, 0], objects: [petal(outer, f.size, 5)] })],
  });
  return n.merge_3d({
    position: f.centre,
    rotation: e.vec3(f.facing[0], f.facing[1], clock.mul(f.spin[1]).add(f.spin[0])),
    objects: [
      ...ring(outer, f.size, f.cup, f.outer, 0, 0),
      ...ring(inner, f.size * 0.6, f.cup + 18, f.inner, count * f.stagger * 0.5, 0.06),
      wayOut(odd),
      disc(core, f.size * 0.3, [0, 0, 0.2], 3),
      disc(outer, f.size * 0.13, [0.04, 0.03, 0.24], 4),
    ],
  });
}
