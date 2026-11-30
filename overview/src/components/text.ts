import { frame, glyph, key, keyframes, mod, nodes as n, vec2, type Num } from "@lumiscia/lumen-sdk";

import { glyphEdges } from "../lib/fonts.js";
import { count, flag } from "../lib/signals.js";
import { DIM, MONO, SANS, WHITE } from "../theme.js";
import { draw, filled, rect } from "./draw.js";
import type { Layer, Params } from "./layers.js";

export type TextOptions = Params<"text"> & {
  readonly content: NonNullable<Params<"text">["content"]>;
  readonly x: Num;
  /** Where the first baseline sits. */
  readonly baseline: Num;
  readonly size: Num;
  readonly weight?: number;
  readonly family?: string;
};

/** A line of type standing on `baseline`, white unless told otherwise. */
export function text({
  content,
  x,
  baseline,
  size,
  weight,
  family,
  ...params
}: TextOptions): Layer {
  return n.text({
    content,
    font_family: family ?? SANS,
    font_weight: weight ?? 500,
    font_size: size,
    color: WHITE,
    position: vec2(x, baseline),
    alignment_vertical: "baseline",
    font_features: { liga: 0, dlig: 0 },
    ...params,
  });
}

export type LabelOptions = Omit<TextOptions, "size" | "family" | "weight"> & {
  readonly size?: number;
};

/** A small monospace label, the voice of every readout. */
export function label({ size, color, ...options }: LabelOptions): Layer {
  return text({ ...options, size: size ?? 20, family: MONO, weight: 500, color: color ?? DIM });
}

export interface TypedOptions {
  readonly content: string;
  readonly x: number;
  readonly baseline: number;
  readonly size: number;
  /** The frame each character lands on. */
  readonly at: readonly number[];
  readonly weight?: number;
  /** Frames in a blink of the cursor once the line is done. */
  readonly blink?: number;
}

/** A line typed one character at a time, with the block cursor that follows it and then blinks. */
export function typed(options: TypedOptions): Layer {
  const { content, x, baseline, size, at } = options;
  const weight = options.weight ?? 500;
  const blink = options.blink ?? 32;
  const edges = glyphEdges(content, size, weight);
  const done = at.at(-1) ?? 0;
  const line = text({
    content,
    x,
    baseline,
    size,
    weight,
    glyph_opacity: flag(glyph.lt(count(at))),
  });
  const cursorX = keyframes(
    frame,
    "hold",
    key((at[0] ?? 0) - 1, x),
    ...at.map((landed, i) => key(landed, x + (edges[i + 1] ?? 0))),
  );
  const cursor = filled(
    rect({
      x: cursorX.add(size * 0.07),
      y: baseline - size * 0.74,
      width: size * 0.46,
      height: size * 0.86,
    }),
    WHITE,
    { opacity: flag(frame.lt(done + 6).or(mod(frame.sub(done), blink).lt(blink / 2))) },
  );
  return n.raster_multimerge({ layers: [line, draw(cursor)] });
}
