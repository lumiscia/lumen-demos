import { nodes as n } from "@lumiscia/lumen-shared";
import { SHADOW, type Hex } from "../theme.js";
import { bg, clear, type Layer } from "./layers.js";

export interface ShadowOptions {
  readonly dx?: number;
  readonly dy?: number;
  readonly radius?: number;
  readonly opacity?: number;
}

/** `source` over a soft shadow of itself. */
export function shadow(
  source: Layer,
  { dx = 8, dy = 12, radius = 14, opacity = 0.3 }: ShadowOptions = {},
): Layer {
  return n.shadow({ color: SHADOW, offset_x: dx, offset_y: dy, radius, opacity, source });
}

/** Fills the bright part of a soft white-on-black mask with a flat colour, hard-edged. */
export function crisp(mask: Layer, fill: Hex, lo = 0.3, hi = 0.36): Layer {
  const hard = n.levels({ black_point: lo, white_point: hi, source: mask });
  return n.merge({ base: clear(), overlay: bg(fill), mask: hard, mask_mode: "luma" });
}
