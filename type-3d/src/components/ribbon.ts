import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import { smooth } from "../lib/motion.js";
import type { Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import type { Hex } from "../theme.js";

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
export function ribbon(r: Ribbon, drawn: Expr<number>): Scene {
  const step = (r.pieces - 1) / (r.points.length - 1);
  const axis = (i: Expr<number>, k: 0 | 1 | 2) =>
    smooth(
      i,
      r.points.map((p, j) => ({ at: j * step, value: p[k] })),
    );
  const at = (i: Expr<number>) => [axis(i, 0), axis(i, 1), axis(i, 2)] as const;
  const [x, y, z] = at(e.instance);
  const [x1, y1, z1] = at(e.instance.add(1));
  const [dx, dy, dz] = [x1.sub(x), y1.sub(y), z1.sub(z)];
  const flat = e.hypot(dx, dz);
  const length = e.hypot(flat, dy);
  const shown = drawn.mul(r.pieces).sub(e.instance).clamp(0, 1);
  const cut = e
    .sin(e.instance.mul(0.23))
    .mul(0.05)
    .add(e.sin(e.instance.mul(0.61).add(1.3)).mul(0.03))
    .add(1);
  return n.instance_3d({
    count: r.pieces - 1,
    position: e.vec3(x.add(dx.mul(0.5)), y.add(dy.mul(0.5)), z.add(dz.mul(0.5))),
    rotation: e.vec3(
      e.atan2(dy, flat).mul(DEG),
      e.atan2(dx.mul(-1), dz.mul(-1)).mul(DEG),
      e.instance.mul(r.twist / r.pieces).add(
        e
          .random(7, e.floor(e.instance.div(FOLD)))
          .sub(0.5)
          .mul(36),
      ),
    ),
    scale: e.vec3(shown.mul(cut), shown, length.mul(shown).mul(1.08)),
    scene: n.shape_3d({
      size: [r.width, r.width * 0.06, 1],
      material: n.material_3d({ color: r.paint, roughness: 0.85, emissive: 0.45 }),
    }),
  });
}
