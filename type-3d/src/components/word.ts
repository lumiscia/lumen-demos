import { nodes as n, type Expr, type Vec3Value } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";
import type { Point } from "../lib/space.js";
import type { Face, Hex } from "../theme.js";

export interface Word {
  readonly content: string;
  readonly face: Face;
  readonly size: number;
  /** How deep the letters are cut, as a share of `size`. */
  readonly depth: number;
  /** The colour the face shows as it is, unlit. */
  readonly ink: Hex;
  /** The colour of the sides the light falls on. */
  readonly side: Hex;
  readonly position: Point;
  readonly rotation: Point | Expr<Vec3Value>;
  /** Extra space after each letter, as a share of `size`. */
  readonly spacing?: number;
}

/** A word cut deep, centred on its position: an unlit face in its ink, and lit sides. */
export function word(w: Word): Scene {
  return n.text_3d({
    content: w.content,
    font_family: w.face.family,
    font_style: w.face.style,
    font_weight: w.face.weight,
    font_size: w.size,
    letter_spacing: (w.spacing ?? 0) * w.size,
    depth: w.depth * w.size,
    position: w.position,
    rotation: w.rotation,
    material: n.material_3d({ color: w.ink, unlit: true }),
    side_material: n.material_3d({ color: w.side, roughness: 0.85, emissive: 0.25 }),
  });
}
