import { frame, key, keyframes, nodes as n, vec2, type Expr } from "@lumiscia/lumen-shared";

import { DISPLAY } from "../theme.js";
import type { Layer } from "./bubble.js";

/** Size of the giant type, whose capitals run from 0.165 to 1.024 of it below a line's top. */
const SIZE = 560;

interface Row {
  /** Top of the line, and where it starts across. */
  readonly top: number;
  readonly from: number;
  /** Pixels it slides each frame; negative slides left. */
  readonly speed: number;
  readonly tilt: number;
}

const ROWS: readonly Row[] = [
  { top: -262, from: -140, speed: -1.3, tilt: -8 },
  { top: 1448, from: -690, speed: 1.1, tilt: -8 },
];

/** The word in giant type, cropped by the frame and sliding, in rows that cross it. */
function rows(content: Expr<string>): Layer {
  return n.raster_multimerge({
    layers: ROWS.map((row) =>
      n.text({
        content,
        font_family: DISPLAY,
        font_size: SIZE,
        color: "#FFFFFF",
        position: vec2(frame.mul(row.speed).add(row.from), row.top),
        anchor: [900, 0.6 * SIZE],
        rotation: row.tilt,
      }),
    ),
  });
}

/**
 * The words for each palette as two layers: the current palette's word, and the one that
 * spreads in with the next palette. `changes` are the frames each palette has fully taken over.
 */
export function words(
  list: readonly string[],
  changes: readonly number[],
): { readonly word: Layer; readonly next: Layer } {
  const sequence = (offset: number) =>
    keyframes(
      frame,
      "hold",
      key(-1, list[Math.min(offset, list.length - 1)] ?? ""),
      ...changes.map((at, i) => key(at, list[Math.min(i + 1 + offset, list.length - 1)] ?? "")),
    );
  return { word: rows(sequence(0)), next: rows(sequence(1)) };
}
