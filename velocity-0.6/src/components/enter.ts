import { lerp, nodes as n, pow, tween, vec2, type Expr, type Num } from "@lumiscia/lumen-shared";
import { OPAQUE, type Hex } from "../theme.js";
import { ARRIVE, GROW, LAND, SMOOTH } from "../timing.js";
import { masked, stack, type Layer, type Raster } from "./layers.js";
import type { Camera, Point, View } from "./view.js";

/** Where a passage's window first sits in the passage before: its centre, scale and turn. */
export interface Inset {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rotate: number;
}

export interface Arrival {
  /** How the passage is seen: shrunk into the inset, then growing back to full size. */
  readonly view: View;
  /** 0 until the window starts to grow, 1 once it covers the frame. */
  readonly grown: Expr<number>;
}

/** The passage arrives small at `inset` on `ARRIVE`, then grows to full size about `pivot` on `GROW`. */
export function arrival(pivot: Point, inset: Inset): Arrival {
  const arrived = tween(0, 1, ARRIVE.start, ARRIVE.frames, LAND);
  const grown = tween(0, 1, GROW.start, GROW.frames, SMOOTH);
  const left = grown.mul(-1).add(1);
  return {
    grown,
    view: {
      x: lerp(lerp(inset.x + 90, inset.x, arrived), pivot[0], grown),
      y: lerp(lerp(inset.y + 50, inset.y, arrived), pivot[1], grown),
      rotate: lerp(inset.rotate + 12, inset.rotate, arrived).mul(left),
      scale: pow(lerp(inset.scale * 0.7, inset.scale, arrived), left),
    },
  };
}

export interface WindowOptions {
  /** Path data of the window about the passage's pivot, in the passage's pixels. */
  readonly window: string;
  /** How far the window scales up, as it grows, to cover the frame. */
  readonly cover: number;
  readonly camera: Camera;
  readonly moulding: Hex;
  readonly border: number;
  readonly shadow: Hex;
}

const product = (a: Num, b: Num): Num =>
  typeof a === "number" ? (typeof b === "number" ? a * b : b.mul(a)) : a.mul(b);
const sum = (a: Num, b: Num): Num =>
  typeof a === "number" ? (typeof b === "number" ? a + b : b.add(a)) : a.add(b);

/**
 * `picture` seen only through its window, which moves with the passage's camera and view and
 * grows with `grown`, ringed by a moulding and casting a shadow while it is still small.
 */
export function through(picture: Raster, { view, grown }: Arrival, options: WindowOptions): Layer {
  const size = product(product(view.scale, options.camera.scale), pow(options.cover, grown));
  const outline = {
    data: options.window,
    position: vec2(view.x, view.y),
    rotation: sum(view.rotate, options.camera.rotate),
    scale: vec2(size, size),
  };
  const window = n.path({ ...outline, fill_paint: OPAQUE });
  const rim = n.path({
    ...outline,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: options.moulding,
    stroke_width: options.border,
  });
  const shadow = n.path({
    ...outline,
    position: vec2(sum(view.x, 12), sum(view.y, 26)),
    fill_paint: options.shadow,
    feather: 160,
    opacity: tween(0.6, 0, GROW.start, GROW.frames * 0.6),
  });
  return n.opacity({
    opacity: tween(0, 1, ARRIVE.start, ARRIVE.frames * 0.4),
    source: stack(shadow, masked(picture, window), rim),
  });
}
