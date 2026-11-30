import { ease, tween, vec2 } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { canvas, palette } from "../../theme.js";
import { beats } from "../timing.js";

const count = 6;
const width = canvas.width / count;

/** Panels unfold right to left in the wake of the darting full stop, each led by an ink spine. */
export function folds(): Drawing[] {
  const visible = between(beats.dash, beats.open + 40);
  return Array.from({ length: count }, (_, index) => {
    const right = canvas.width - index * width;
    const start = beats.dash + 1 + index * 2.2;
    const opening = tween(0, 1, start, 11, ease.outBack);
    const last = index === count - 1;
    return [
      rect(
        {
          width: width + 2,
          height: canvas.height,
          position: [right - width - 1, 0],
          anchor: [width + 2, 0],
          scale: vec2(opening, 1),
        },
        { fill: palette.orange, opacity: visible },
      ),
      rect(
        {
          width: tween(14, 3, start + 6, 8, ease.outCubic),
          height: canvas.height,
          position: vec2(opening.mul(-(width + 1)).add(right), 0),
        },
        {
          fill: palette.ink,
          opacity: between(start, beats.round + 22)
            .mul(tween(1, last ? 0 : 0.2, start + 8, 10, ease.outCubic))
            .mul(tween(1, 0, beats.round + 8, 14, ease.outCubic)),
        },
      ),
    ];
  }).flat();
}
