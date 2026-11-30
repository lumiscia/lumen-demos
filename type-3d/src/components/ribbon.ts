import {
  atan2,
  floor,
  hypot,
  instance,
  nodes as n,
  random,
  sin,
  vec3,
  type Expr,
} from "@lumiscia/lumen-shared";
import { curve, type Knot } from "../lib/curve.js";
import type { Point } from "../lib/space.js";
import type { Hex } from "../theme.js";
import type { Scene } from "./camera.js";
import { BLACK, type Look } from "./word.js";

const DEG = 180 / Math.PI;
/** Pieces between one fold of the strip and the next. */
const FOLD = 24;

export interface Ribbon {
  /** The points the ribbon passes through, in order. */
  readonly points: readonly Point[];
  /** Pieces it is cut into: the more, the smoother its bends. */
  readonly pieces: number;
  readonly width: number;
  /** Degrees it twists about itself from one end to the other. */
  readonly twist: number;
  readonly paint: Hex;
}

/**
 * A lit paper strip through `points`, laid piece by piece along the smooth curve through them, and
 * drawn on from its start as `drawn` goes from 0 to 1. It is folded every few pieces, so each
 * stretch between folds catches the light a little differently, and its cut edges wander.
 */
export function ribbon(look: Look, r: Ribbon, drawn: Expr<number>): Scene {
  const step = (r.pieces - 1) / (r.points.length - 1);
  const axis = (k: 0 | 1 | 2): Knot[] => r.points.map((p, i) => ({ at: i * step, value: p[k] }));
  const [xs, ys, zs] = [axis(0), axis(1), axis(2)];
  const at = (i: Expr<number>) => [curve(i, xs), curve(i, ys), curve(i, zs)] as const;
  const [x, y, z] = at(instance);
  const [x1, y1, z1] = at(instance.add(1));
  const [dx, dy, dz] = [x1.sub(x), y1.sub(y), z1.sub(z)];
  const flat = hypot(dx, dz);
  const length = hypot(flat, dy);
  const shown = drawn.mul(r.pieces).sub(instance).clamp(0, 1);
  const cut = sin(instance.mul(0.23))
    .mul(0.05)
    .add(sin(instance.mul(0.61).add(1.3)).mul(0.03))
    .add(1);
  return n.instance_3d({
    count: r.pieces - 1,
    position: vec3(x.add(dx.mul(0.5)), y.add(dy.mul(0.5)), z.add(dz.mul(0.5))),
    rotation: vec3(
      atan2(dy, flat).mul(DEG),
      atan2(dx.mul(-1), dz.mul(-1)).mul(DEG),
      instance.mul(r.twist / r.pieces).add(
        random(7, floor(instance.div(FOLD)))
          .sub(0.5)
          .mul(36),
      ),
    ),
    scale: vec3(shown.mul(cut), shown, length.mul(shown).mul(1.08)),
    scene: n.shape_3d({
      size: [r.width, r.width * 0.06, 1],
      material: n.material_3d({
        color: look === "matte" ? BLACK : r.paint,
        unlit: look === "matte",
        roughness: 0.85,
        emissive: look === "matte" ? 0 : 0.45,
      }),
    }),
  });
}
