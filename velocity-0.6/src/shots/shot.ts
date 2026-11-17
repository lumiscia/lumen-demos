import type { Layer } from "../components/layers.js";
import type { Passage } from "../timing.js";

/** One passage of the edit, built in its own frames from its first. */
export interface Shot {
  readonly name: string;
  readonly passage: Passage;
  readonly build: () => Layer;
}
