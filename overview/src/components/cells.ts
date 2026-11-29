import {
  floor,
  frame,
  nodes as n,
  vec2,
  type Expr,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { H, MONO, W } from "../theme.js";
import { black, stack, type Layer, type Raster } from "./layers.js";
import { cellsShader } from "./shaders.js";

/**
 * A full frame of the film's source in monospace, with the three weights the cell shader picks
 * from in its red, green and blue channels.
 */
function grid(source: string, size: number, offset: number): Layer {
  const columns = Math.ceil(W / (size * 0.6));
  const rows = Math.ceil(H / size);
  const perNode = Math.max(1, Math.floor(2048 / columns));
  const start = Math.max(0, offset) % Math.max(1, source.length - columns * rows);
  const layers: Layer[] = [];
  for (const [weight, color] of [
    [300, "#ff0000"],
    [600, "#00ff00"],
    [900, "#0000ff"],
  ] as const) {
    for (let row = 0; row < rows; row += perNode) {
      const lines: string[] = [];
      for (let r = row; r < Math.min(row + perNode, rows); r += 1) {
        lines.push(source.slice(start + r * columns, start + (r + 1) * columns));
      }
      layers.push(
        n.text({
          content: source === "" ? "" : lines.join("\n"),
          font_family: MONO,
          font_weight: weight,
          font_size: size,
          line_height: size,
          color,
          position: [0, row * size],
          font_features: { liga: 0, calt: 0 },
        }),
      );
    }
  }
  return n.raster_multimerge({ blend_mode: "add", layers });
}

/** A `scroll` that climbs the page of text under the picture as it is printed. */
export const CLIMB = vec2(0, floor(frame.mul(1.5)));

export interface CellOptions {
  /** The text the cells are set in: the film's own source. */
  readonly source: string;
  /** Font size of the grid, which is also the cell's height; a cell is 0.6 of it wide. */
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
      cell: [size * 0.6, size],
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
