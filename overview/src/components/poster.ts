import { nodes as n, type Color, type Expr } from "@lumiscia/lumen-shared";

import { fitSize } from "../lib/fonts.js";
import { steps, words } from "../lib/signals.js";
import { HEAVY, LINE, MARGIN, MONO, type Hex } from "../theme.js";
import type { Layer } from "./layers.js";
import { text } from "./text.js";

export const LEAD = "A video is";
export const THESIS = `${LEAD} a file.`;
export const LEAD_SIZE = fitSize(LEAD, LINE);

// Baselines of the two lines of a poster: the sentence's start, and whatever ends it.
export const B1 = 500;
export const B2 = 800;

type Ink = Hex | Expr<Color>;

/** The poster's first line. */
export function lead(color: Hex): Layer {
  return text({ content: LEAD, x: MARGIN, baseline: B1, size: LEAD_SIZE, weight: HEAVY, color });
}

export interface ReelOptions {
  readonly names: readonly string[];
  /** The frame each name comes up on. */
  readonly frames: readonly number[];
  readonly color: Ink;
  readonly box?: Ink;
}

/** The second line as a reel of file names, each set as wide as the line, so it jumps in size as it changes. */
export function reel({ names, frames, color, box }: ReelOptions): Layer {
  return n.text({
    content: words(frames, names),
    font_family: MONO,
    font_weight: HEAVY,
    font_size: steps(
      frames,
      names.map((name) => Math.min(330, fitSize(name, LINE, HEAVY, MONO))),
    ),
    color,
    position: [MARGIN, B2],
    alignment_vertical: "baseline",
    font_features: { liga: 0, calt: 0 },
    ...(box === undefined ? {} : { highlight: { paint: box, padding: [30, 6] } }),
  });
}
