import { ease, nodes as n, tween, type Num } from "@lumiscia/lumen-shared";

import { pulse } from "../lib/signals.js";
import { H, W } from "../theme.js";
import type { Layer, Raster } from "./layers.js";

type Pivot = readonly [number, number];

export interface MoveOptions {
  readonly x?: Num;
  readonly y?: Num;
  readonly scale?: Num;
  readonly rotate?: Num;
  /** The point that scaling holds still; the centre of the frame if not given. */
  readonly pivot?: Pivot;
  /** Shutter angle of the smear the move leaves. */
  readonly blur?: number;
}

/** `source` moved and scaled as a whole. */
export function move(source: Raster, options: MoveOptions): Layer {
  const { pivot } = options;
  return n.transform({
    ...(pivot === undefined ? {} : { custom_pivot: true, pivot_x: pivot[0], pivot_y: pivot[1] }),
    translate_x: options.x ?? 0,
    translate_y: options.y ?? 0,
    scale_x: options.scale ?? 1,
    scale_y: options.scale ?? 1,
    rotate: options.rotate ?? 0,
    motion_blur: options.blur ?? 0,
    source,
  });
}

/** `source` flying in from `from`, in frame widths and heights, over `frames` from frame 0. */
export function arrive(source: Raster, from: readonly [number, number], frames: number): Layer {
  const left = tween(1, 0, 0, frames, ease.outExpo);
  return move(source, { x: left.mul(from[0] * W), y: left.mul(from[1] * H), blur: 200 });
}

/** `source` streaked along the rays from `center`, by `amount` of each pixel's distance from it. */
export function zoom(source: Raster, amount: Num, center: Pivot = [W / 2, H / 2]): Layer {
  return n.zoom_blur({ amount, center: [center[0], center[1]], source });
}

export interface SlamOptions {
  /** The scale it arrives at. */
  readonly from?: number;
  readonly frames?: number;
  readonly pivot?: Pivot;
  /** The zoom blur it arrives with. */
  readonly blur?: number;
}

/** `source` landing on frame `at`: it arrives oversized and streaked and is still `frames` later. */
export function slam(source: Raster, at: number, options: SlamOptions = {}): Layer {
  const frames = options.frames ?? 8;
  const moved = move(source, {
    ...(options.pivot === undefined ? {} : { pivot: options.pivot }),
    scale: tween(options.from ?? 1.2, 1, at, frames, ease.outExpo),
  });
  return zoom(moved, tween(options.blur ?? 0.3, 0, at, frames, ease.outCubic), options.pivot);
}

/** `source` kicked toward the camera on each of `hits`, by `amount` of its size. */
export function punch(
  source: Raster,
  hits: readonly number[],
  amount = 0.04,
  pivot?: Pivot,
): Raster {
  if (hits.length === 0) {
    return source;
  }
  const moved = move(source, {
    ...(pivot === undefined ? {} : { pivot }),
    scale: pulse(hits, 7, amount).add(1),
  });
  return zoom(moved, pulse(hits, 5, amount * 3), pivot);
}
