import {
  instance,
  key,
  keyframes,
  nodes as n,
  random,
  sin,
  vec3,
  type Expr,
} from "@lumiscia/lumen-shared";
import { add, turn, type Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import type { Scene } from "./camera.js";
import { SMOOTH, table } from "./motion.js";
import { margin, sheet } from "./paper.js";
import { BLACK, WHITE, type Look } from "./word.js";

const PETAL = [256, 640] as const;
const DISC = [256, 256] as const;
/** How far a petal's or a disc's cut edge wanders, in pixels. */
const RAGGED = 5;
/** The petal's width as a share of its length. */
const SLIM = PETAL[0] / PETAL[1];
/** The share of a canvas the shape itself spans, edge to edge. */
const FILL = 1 - (2 * margin(RAGGED)) / PETAL[1];

/** A paper petal about `length` long in `paint`, its base at the origin and its tip up +Y. */
export function petal(look: Look, paint: Hex, length: number, seed = 0): Scene {
  const size = length / FILL;
  return n.image_plane_3d({
    source: sheet({
      cut: "petal",
      paint,
      seed,
      size: PETAL,
      ragged: RAGGED,
      creased: look === "colour",
    }),
    width: size * SLIM,
    position: [0, length / 2, 0],
  });
}

/** A paper disc about `size` across in `paint`, facing +Z. */
export function disc(
  look: Look,
  paint: Hex,
  size: number,
  position: Point = [0, 0, 0],
  seed = 0,
): Scene {
  return n.image_plane_3d({
    source: sheet({
      cut: "disc",
      paint,
      seed,
      size: DISC,
      ragged: RAGGED,
      creased: look === "colour",
    }),
    width: size / (1 - (2 * margin(RAGGED)) / DISC[0]),
    position,
  });
}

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
  /** Turn of each petal about the centre, in degrees, the odd one last. */
  readonly angles: readonly number[];
  /** Turns of the smaller petals in front, which leave the odd one clear. */
  readonly inner: readonly number[];
  /** The flower's turn about its centre on frame 0, and degrees it turns a frame. */
  readonly spin: readonly [number, number];
  /** Frame the first petal starts to open on, and frames from one petal to the next. */
  readonly open: number;
  readonly stagger: number;
}

const spin = (f: Flower, t: number) => f.spin[0] + f.spin[1] * t;

/** The middle of the odd petal and the way its face points, in the scene, on frame `t`. */
export function oddPetal(f: Flower, t: number): { centre: Point; normal: Point } {
  const angle = f.angles[f.angles.length - 1] ?? 0;
  const at = (p: Point) =>
    add(
      f.centre,
      turn(turn(turn(p, [f.cup, 0, 0]), [0, 0, angle]), [f.facing[0], f.facing[1], spin(f, t)]),
    );
  const centre = at([0, f.size / 2, 0]);
  const front = at([0, f.size / 2, 1]);
  return { centre, normal: add(front, centre, -1) };
}

const GROW = 36;

/**
 * Petals opening one after another about a core as the flower turns. The last petal is the way
 * out: left out in colour, and the white of the matte.
 */
export function flower(look: Look, f: Flower, clock: Expr<number>): Scene {
  const matte = look === "matte";
  const [outer, inner, core] = f.paint;
  const count = f.angles.length - 1;
  const open = (from: Expr<number>) =>
    keyframes(from, key(f.open, 0, SMOOTH), key(f.open + GROW, 1));
  // Each ring alternates two sheets, so neighbouring petals are creased differently.
  const ring = (
    paint: Hex,
    size: number,
    cup: number,
    angles: readonly number[],
    late: number,
    z: number,
  ) =>
    [0, 1].map((variant) => {
      const turns = angles.filter((_, i) => i % 2 === variant);
      const grown = open(clock.sub(instance.mul(2).add(variant).mul(f.stagger).add(late)));
      return n.instance_3d({
        count: turns.length,
        rotation: vec3(0, 0, table(instance, turns)),
        scale: vec3(grown, grown, grown),
        scene: n.merge_3d({
          position: [0, 0, z],
          rotation: [cup, 0, 0],
          objects: [petal(look, matte ? BLACK : paint, size, variant + size)],
        }),
      });
    });
  const angles = f.angles.slice(0, count);
  const back = ring(outer, f.size, f.cup, angles, 0, 0);
  const front = ring(inner, f.size * 0.6, f.cup + 18, f.inner, count * f.stagger * 0.5, 0.06);
  const last = open(clock.sub(count * f.stagger));
  const odd = n.merge_3d({
    rotation: [0, 0, f.angles[count] ?? 0],
    scale: vec3(last, last, last),
    objects: [n.merge_3d({ rotation: [f.cup, 0, 0], objects: [petal("matte", WHITE, f.size)] })],
  });
  const middle = matte
    ? [disc(look, BLACK, f.size * 0.3, [0, 0, 0.2])]
    : [
        disc(look, core, f.size * 0.3, [0, 0, 0.2], 3),
        disc(look, outer, f.size * 0.13, [0.04, 0.03, 0.24], 4),
      ];
  return n.merge_3d({
    position: f.centre,
    rotation: vec3(f.facing[0], f.facing[1], clock.mul(f.spin[1]).add(f.spin[0])),
    objects: [...back, ...front, ...(matte ? [odd] : []), ...middle],
  });
}

export interface Drift {
  readonly count: number;
  readonly seed: number;
  /** The box the petals fill, by its least and greatest corners. */
  readonly from: Point;
  readonly to: Point;
  readonly size: number;
  /** World units a second the petals sink. */
  readonly fall: number;
}

/** Petals tumbling slowly through a box of the room, each on its own turn. */
export function drift(look: Look, d: Drift, clock: Expr<number>, paint: Hex): Scene {
  const r = (k: number) => random(d.seed * 31 + k, instance);
  const span = (k: number, a: number, b: number) =>
    r(k)
      .mul(b - a)
      .add(a);
  const t = clock.div(60);
  const sway = sin(t.mul(1.3).add(r(6).mul(6))).mul(0.25);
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
    position: vec3(
      span(0, d.from[0], d.to[0]).add(sway),
      span(1, d.from[1], d.to[1]).sub(t.mul(d.fall)),
      span(2, d.from[2], d.to[2]),
    ),
    rotation: vec3(tumble(3, 160), tumble(4, 140), tumble(5, 90)),
    scale: vec3(size, size, size),
    scene: petal(look, look === "matte" ? BLACK : paint, d.size, d.seed),
  });
}
