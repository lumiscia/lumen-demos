import { ease, tween, vec2 } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { between } from "../../lib/clock.js";
import { palette } from "../../theme.js";
import { beats } from "../timing.js";

const width = 1920 / 6;

/** Panels unfold right to left in the wake of the darting full stop, each led by an ink spine. */
export function folds() {
  const visible = between(beats.dash, beats.open + 40);
  return Array.from({ length: 6 }, (_, index) => {
    const right = 1920 - index * width;
    const start = beats.dash + 1 + index * 2.2;
    const opening = tween(0, 1, start, 11, ease.outBack);
    return [
      rect({
        width: width + 2,
        height: 1080,
        position: [right - width - 1, 0],
        anchor: [width + 2, 0],
        scale: vec2(opening, 1),
        fill_paint: palette.orange,
        opacity: visible,
        motion_blur: 180,
      }),
      rect({
        width: tween(14, 3, start + 6, 8, ease.outCubic),
        height: 1080,
        position: vec2(opening.mul(-(width + 1)).add(right), 0),
        fill_paint: palette.ink,
        opacity: between(start, beats.round + 22)
          .mul(tween(1, index === 5 ? 0 : 0.2, start + 8, 10, ease.outCubic))
          .mul(tween(1, 0, beats.round + 8, 14, ease.outCubic)),
        motion_blur: 180,
      }),
    ];
  }).flat();
}
