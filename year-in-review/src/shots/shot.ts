import type { Layer } from "../components/layers.js";
import type { Lens } from "../components/lens.js";
import type { Measure } from "../components/measure.js";
import type { Recap } from "../data.js";

/** What every shot is built from. */
export interface Context {
  readonly lens: Lens;
  readonly measure: Measure;
  readonly recap: Recap;
}

/** One idea of the piece: its layers, bottom first, and the frames it can be seen in. */
export interface Shot {
  readonly from: number;
  readonly to: number;
  readonly layers: readonly Layer[];
}
