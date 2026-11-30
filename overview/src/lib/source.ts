import { MONO_ADVANCE, W } from "../theme.js";

/** Where `marker` first appears in the film's source, or 0, as an offset for `cells`. */
export function offsetOf(source: string, marker: string): number {
  return Math.max(0, source.indexOf(marker));
}

/** The `cells` offset that prints `marker` starting at the pixel `(x, y)` of a grid of `size`. */
export function offsetAt(
  source: string,
  marker: string,
  x: number,
  y: number,
  size: number,
): number {
  const columns = Math.ceil(W / (size * MONO_ADVANCE));
  const cell = Math.floor(y / size) * columns + Math.floor(x / (size * MONO_ADVANCE));
  return Math.max(0, offsetOf(source, marker) - cell);
}
