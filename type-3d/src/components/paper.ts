import { nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "../lib/nodes.js";
import { paperShader } from "../shaders/paper.js";
import type { Hex } from "../theme.js";

/** The light a ridge catches. */
const SHINE: Hex = "#FFF6E6";

export type Cut = "petal" | "disc" | "ring";
const KIND: Record<Cut, number> = { petal: 0, disc: 1, ring: 2 };

export interface Sheet {
  readonly cut: Cut;
  readonly paint: Hex;
  /** Which edge and which folds it has. */
  readonly seed: number;
  /** The canvas in pixels. */
  readonly size: readonly [number, number];
  /** For a ring, half the opening in pixels. */
  readonly hole?: readonly [number, number];
  /** How far the edge wanders from the true shape, in pixels. */
  readonly ragged: number;
}

/** Room the edge needs at each side of the canvas, in pixels. */
export const margin = (ragged: number): number => ragged * 1.5 + 2;

/** A creased paper cut-out on a transparent canvas. */
export function sheet(s: Sheet): Raster {
  const [width, height] = s.size;
  return {
    ...paperShader.node({
      kind: KIND[s.cut],
      seed: s.seed,
      ragged: s.ragged,
      hole: [s.hole?.[0] ?? 0, s.hole?.[1] ?? 0],
      paint: s.paint,
      shine: SHINE,
    }),
    inputs: { source: n.background({ paint: "#00000000", width, height }) },
  };
}
