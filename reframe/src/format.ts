import {
  ease,
  lerp,
  max,
  min,
  nodes as n,
  tween,
  vec2,
  type Expr,
  type NodeSource,
  type NodeValue,
} from "@lumiscia/lumen-shared";

import { CLEAR, CLIP, H, JOIN, JOIN_AT, SPLIT, SPLIT_AT, W, WHITE } from "./theme.js";

export type Raster = NodeSource<"raster">;
export type Layer = NodeValue<"raster">;

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** One output format: where it rests, which source point it keeps centred, and its grade. */
export interface Format {
  readonly box: Box;
  readonly focus: readonly [number, number];
  readonly radius: number;
  readonly saturation: number;
  readonly lightness: number;
  /** Frames this format trails the first one by, both ways. */
  readonly lag: number;
}

/** 0 at full frame, 1 in the format's own box. */
export const progress = (lag: number): Expr<number> =>
  tween(0, 1, SPLIT_AT + lag, SPLIT, ease.inOutExpo).sub(
    tween(0, 1, JOIN_AT + lag, JOIN, ease.inOutCubic),
  );

/** The clip in one format: it starts as the full frame and settles into the format's box. */
export function reframe(clip: Raster, format: Format): Layer {
  const p = progress(format.lag);
  const { box, focus } = format;
  const x = lerp(0, box.x, p);
  const y = lerp(0, box.y, p);
  const w = lerp(W, box.w, p);
  const h = lerp(H, box.h, p);
  const scale = max(w.div(CLIP.width), h.div(CLIP.height));
  // The focus point, kept far enough from the clip's edges that the crop never leaves it.
  const halfW = w.div(scale.mul(2));
  const halfH = h.div(scale.mul(2));
  const fx = max(halfW, min(lerp(CLIP.width / 2, focus[0], p), halfW.mul(-1).add(CLIP.width)));
  const fy = max(halfH, min(lerp(CLIP.height / 2, focus[1], p), halfH.mul(-1).add(CLIP.height)));

  const graded = n.hue_saturation({
    saturation: lerp(1, format.saturation, p),
    lightness: lerp(0, format.lightness, p),
    source: clip,
  });
  const placed = n.transform({
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: scale,
    scale_y: scale,
    translate_x: x.add(w.div(2)).sub(scale.mul(fx)),
    translate_y: y.add(h.div(2)).sub(scale.mul(fy)),
    source: graded,
  });
  const window = n.shape({
    geometry_kind: "rectangle",
    position: vec2(x, y),
    width: w,
    height: h,
    border_radius: lerp(0, format.radius, p),
    fill_paint: WHITE,
  });
  const cut = n.merge({
    mask_mode: "alpha",
    base: n.background({ paint: CLEAR }),
    overlay: placed,
    mask: window,
  });
  return n.shadow({ source: cut, offset_y: 18, radius: 36, opacity: p.mul(0.2) });
}
