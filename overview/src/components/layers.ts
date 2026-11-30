import {
  nodes as n,
  type Expr,
  type Num,
  type NodeSource,
  type NodeValue,
} from "@lumiscia/lumen-shared";

import { BLACK, CLEAR, WHITE, type Hex } from "../theme.js";

export type Raster = NodeSource<"raster">;
export type Layer = NodeValue<"raster">;

export function fill(paint: Hex): Layer {
  return n.background({ paint });
}

export const black = (): Layer => fill(BLACK);
export const white = (): Layer => fill(WHITE);

export function stack(...layers: readonly Raster[]): Layer {
  return n.raster_multimerge({ layers });
}

/** `overlay` where `mask` covers it, and nothing elsewhere. */
export function masked(overlay: Raster, mask: Raster): Layer {
  return n.merge({ mask_mode: "alpha", base: fill(CLEAR), overlay, mask });
}

export function show(source: Raster, opacity: Num): Layer {
  return n.opacity({ opacity, source });
}

/** One of `layers`, chosen by index. */
export function pick(index: Expr<number>, ...layers: readonly Raster[]): Layer {
  return n.switch({ selected_layer: index, layers });
}
