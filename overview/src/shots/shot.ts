import type { Raster } from "../components/layers.js";
import type { Clock } from "../timing.js";

export interface Shot {
  readonly name: string;
  /** How long it runs, in sixteenth notes of the track. */
  readonly sixteenths: number;
  /** Frames at its start that it spends arriving over the shot before it, which plays on underneath. */
  readonly enter?: number;
  /** The shot, given its place in the track and the film's source for its cells to print. */
  readonly build: (t: Clock, source: string) => Raster;
}
