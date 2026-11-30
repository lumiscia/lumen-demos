import {
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  tween,
  type Expr,
  type Num,
} from "@lumiscia/lumen-shared";

import { between, flag, pulse } from "../lib/signals.js";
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

/** Frames a snap takes: a camera in this film holds, then moves for this long. */
export const SNAP = 9;

/** A hit, the value to snap to on it, and how far the value then creeps each frame until the next. */
export type Step = readonly [hit: number, value: number, creep?: number];

/**
 * A value that snaps to the next of `steps` on its hit, and between snaps holds or creeps. After the
 * last snap it creeps until `end`.
 */
export function snaps(rest: number, steps: readonly Step[], end = 0, move = SNAP): Expr<number> {
  let from = rest;
  const keys = steps.flatMap(([hit, value, creep = 0], i) => {
    const next = steps[i + 1]?.[0] ?? Math.max(end, hit + move);
    const leave = key(hit, from, ease.outExpo);
    from = value + creep * (next - hit - move);
    return [leave, key(hit + move, value, creep === 0 ? "hold" : "linear")];
  });
  const last = steps.at(-1);
  const rested = last === undefined ? [] : [key(Math.max(end, last[0] + move) + 1, from, "hold")];
  return keyframes(frame, key(-1, rest, "hold"), ...keys, ...rested);
}

/** Frames of a snap that move far enough to smear: it eases out, so the rest are all but still. */
const FAST = 4;

/** `source` with its motion smeared over the shutter on the fast frames of each snap that starts on one of `hits`. */
export function whipped(source: Raster, hits: readonly number[], samples = 8): Layer {
  const moving = hits.map((hit) => flag(between(hit, hit + FAST))).reduce((sum, on) => sum.add(on));
  return n.switch({
    selected_layer: moving,
    layers: [source, n.motion_blur({ samples, shutter: 220, source })],
  });
}
