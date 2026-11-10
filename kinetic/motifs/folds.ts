import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats } from "../timing.js";

const width = 1920 / 6;

/** Panels unfold right to left in the wake of the darting full stop, each led by an ink spine. */
export function folds(composition: Composition) {
  const visible = expression(between(beats.dash, beats.open + 40));
  return Array.from({ length: 6 }, (_, index) => {
    const right = 1920 - index * width;
    const start = beats.dash + 1 + index * 2.2;
    const opening = tween(0, 1, start, 11, "out_back");
    return [
      rectangle(composition, {
        width: width + 2,
        height: 1080,
        position: [right - width - 1, 0],
        anchor: [width + 2, 0],
        scale: expression(`vec2(${opening}, 1)`),
        fill_paint: palette.orange,
        opacity: visible,
        motion_blur: 180,
      }),
      rectangle(composition, {
        width: expression(tween(14, 3, start + 6, 8)),
        height: 1080,
        position: expression(`vec2(${right} - ${width + 1} * ${opening}, 0)`),
        fill_paint: palette.ink,
        opacity: expression(
          `${between(start, beats.round + 22)} * ${tween(1, index === 5 ? 0 : 0.2, start + 8, 10)} * ${tween(1, 0, beats.round + 8, 14)}`,
        ),
        motion_blur: 180,
      }),
    ];
  }).flat();
}
