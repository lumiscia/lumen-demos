import {
  floor,
  frame,
  nodes as n,
  vec2,
  type Expr,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-sdk";

import { H, MONO, MONO_ADVANCE, W } from "../theme.js";
import { black, stack, type Layer, type Raster } from "./layers.js";
import { cellsShader } from "../shaders/cells.js";

/**
 * A full frame of the film's source in monospace, with the three weights the cell shader picks
 * from in its red, green and blue channels.
 */
function grid(source: string, size: number, offset: number): Layer {
  const columns = Math.ceil(W / (size * MONO_ADVANCE));
  const rows = Math.ceil(H / size);
  const start = Math.max(0, offset) % Math.max(1, source.length - columns * rows);
  const lines = Array.from({ length: rows }, (_, row) =>
    source.slice(start + row * columns, start + (row + 1) * columns),
  );
  // The pass that builds the source has none yet; empty lines would print in it as runs of `\n`.
  const content = source === "" ? "" : lines.join("\n");
  const weights = [
    [300, "#ff0000"],
    [600, "#00ff00"],
    [900, "#0000ff"],
  ] as const;
  return n.raster_multimerge({
    blend_mode: "add",
    layers: weights.map(([weight, color]) =>
      n.text({
        content,
        font_family: MONO,
        font_weight: weight,
        font_size: size,
        line_height: size,
        color,
        font_features: { liga: 0, calt: 0 },
      }),
    ),
  });
}

/** A `scroll` that climbs the page of text under the picture as it is printed. */
export const CLIMB = vec2(0, floor(frame.mul(1.5)));

export interface CellOptions {
  /** The text the cells are set in: the film's own source. */
  readonly source: string;
  /** Font size of the grid, which is also the cell's height. */
  readonly size: number;
  /** Characters of the source skipped before the first cell. */
  readonly offset?: number;
  readonly gain?: Num;
  readonly reveal?: Num;
  readonly drop?: Num;
  readonly seed?: Num;
  readonly dots?: Num;
  readonly mono?: Num;
  /** Pixels the page of text has moved up and to the left under the picture; keep them whole. */
  readonly scroll?: Vec2 | Expr<Vec2>;
}

/** `picture` printed in the film's source: one cell per character, weight by brightness. */
export function cells(picture: Raster, options: CellOptions): Layer {
  const { source, size } = options;
  return {
    ...cellsShader.node({
      cell: [size * MONO_ADVANCE, size],
      gain: options.gain ?? 1,
      reveal: options.reveal ?? -1,
      drop: options.drop ?? 0,
      seed: options.seed ?? 0,
      dots: options.dots ?? 0,
      mono: options.mono ?? 0,
      scroll: options.scroll ?? [0, 0],
    }),
    inputs: { source: [picture, grid(source, size, options.offset ?? 0)] },
  };
}

/** `picture`, an opaque frame, set in the film's source as white characters on black. */
export function printed(picture: Raster, source: string, size: number): Layer {
  return stack(black(), cells(picture, { source, size, mono: 1 }));
}
