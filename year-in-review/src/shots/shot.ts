import type { Lens } from "../components/lens.js";
import type { Measure } from "../components/measure.js";
import type { Layer } from "../components/type.js";
import type { Recap } from "../recap.js";

export interface Context {
  readonly lens: Lens;
  readonly measure: Measure;
  readonly recap: Recap;
}

/** One idea of the piece: its layers, and the frames it can be seen in. */
export interface Shot {
  readonly from: number;
  readonly to: number;
  readonly layers: Layer[];
}
