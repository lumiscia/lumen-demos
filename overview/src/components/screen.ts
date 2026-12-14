import { expressions as e } from "@lumiscia/lumen-shared";

import { flag, stepped } from "../lib/signals.js";
import { pick, type Layer, type Raster } from "./layers.js";
import { screenShader } from "../shaders/screen.js";

export type ScreenOptions = NonNullable<Parameters<typeof screenShader.node>[0]>;

/** The glitch and screen pass over an opaque frame. */
export function screen(source: Raster, options: ScreenOptions): Layer {
  return { ...screenShader.node(options), inputs: { source } };
}

/** Blocks jump and rows slide for the last `n` frames of a shot, reshuffled every two frames. */
export function breakup(frames: number, n = 6): ScreenOptions {
  const on = flag(e.frame.gte(frames - n));
  return {
    block: [192, 54],
    mosh: on.mul(0.32),
    tear: on.mul(0.3),
    band: 14,
    slide: 220,
    seed: stepped(2),
  };
}

/** `source` swapped for the next of `others` for `hold` frames on each of `hits`. */
export function bursts(
  source: Raster,
  others: readonly Raster[],
  hits: readonly number[],
  hold = 3,
): Raster {
  if (hits.length === 0) {
    return source;
  }
  const sorted = [...hits].sort((a, b) => a - b);
  const keys = sorted.flatMap((hit, i) => {
    const until = Math.min(hit + hold, sorted[i + 1] ?? Infinity);
    return [e.key(hit, 1 + (i % others.length)), e.key(until, 0)];
  });
  return pick(e.keyframes(e.frame, "hold", e.key(-1, 0), ...keys), source, ...others);
}
