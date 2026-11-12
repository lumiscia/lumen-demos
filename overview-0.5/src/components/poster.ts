import { nodes as n, vec2, type NodeInput } from "@lumiscia/lumen-shared";

import { fit } from "../lib/measure.js";
import { steps, words } from "../lib/signals.js";
import { FULL, HEAVY, M, MONO, type Hex } from "../theme.js";
import type { Layer } from "./layers.js";
import { text } from "./text.js";

export const LEAD = "A video is";
export const THESIS = `${LEAD} a file.`;
export const LEAD_SIZE = fit(LEAD, FULL);

// Baselines of the two lines of a poster: the sentence's start, and whatever ends it.
export const B1 = 500;
export const B2 = 800;

type Ink = NonNullable<NonNullable<NodeInput<"text">["params"]>["color"]>;

/** The poster's first line. */
export function lead(color: Hex): Layer {
  return text({ content: LEAD, x: M, baseline: B1, size: LEAD_SIZE, weight: HEAVY, color });
}

export interface ReelOptions {
  readonly names: readonly string[];
  /** The frame each name comes up on. */
  readonly frames: readonly number[];
  readonly color: Ink;
  readonly box?: Ink;
}

/** The second line as a reel of file names, each set as wide as the frame, so the line jumps in size as it changes. */
export function reel({ names, frames, color, box }: ReelOptions): Layer {
  const size = steps(
    frames,
    names.map((name) => Math.min(330, fit(name, FULL, HEAVY, MONO))),
  );
  return n.text({
    content: words(frames, names),
    font_family: MONO,
    font_weight: HEAVY,
    font_size: size,
    color,
    position: vec2(M, size.mul(-0.955).add(B2)),
    font_features: { liga: 0, calt: 0 },
    ...(box === undefined ? {} : { highlight: { paint: box, padding: [30, 6] } }),
  });
}
