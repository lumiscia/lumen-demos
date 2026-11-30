import { nodes as n, type Expr, type Vec3Value } from "@lumiscia/lumen-shared";
import type { Point } from "../lib/space.js";
import type { Face, Hex } from "../theme.js";
import type { Scene } from "./camera.js";

/** How a room is drawn: in colour, or as the matte of its way out, white on black. */
export type Look = "colour" | "matte";

export const BLACK: Hex = "#000000";
export const WHITE: Hex = "#ffffff";

/** Thickness of the face a word carries on its front. */
const FACE = 0.012;

type Place = Point | Expr<Vec3Value>;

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
  readonly position: Place;
  readonly rotation: Place;
  readonly scale?: Place;
  readonly spacing?: number;
  readonly align?: "left" | "center" | "right";
}

/** A word cut deep: lit sides in a deeper colour, and on its front an unlit face in its ink. */
export function word(look: Look, w: Word): Scene {
  const depth = w.depth * w.size;
  const type = {
    content: w.content,
    font_family: w.face.family,
    font_style: w.face.style,
    font_weight: w.face.weight,
    font_size: w.size,
    letter_spacing: (w.spacing ?? 0) * w.size,
    alignment_horizontal: w.align ?? "center",
    alignment_vertical: "middle",
  } as const;
  const objects =
    look === "matte"
      ? [n.text_3d({ ...type, depth, material: n.material_3d({ color: BLACK, unlit: true }) })]
      : [
          n.text_3d({
            ...type,
            depth,
            material: n.material_3d({ color: w.side, roughness: 0.85, emissive: 0.25 }),
          }),
          n.text_3d({
            ...type,
            depth: FACE,
            position: [0, 0, depth / 2 + FACE / 2],
            material: n.material_3d({ color: w.ink, unlit: true }),
          }),
        ];
  return n.merge_3d({
    position: w.position,
    rotation: w.rotation,
    ...(w.scale === undefined ? {} : { scale: w.scale }),
    objects,
  });
}
