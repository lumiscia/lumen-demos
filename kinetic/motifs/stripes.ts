import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats, stage } from "../timing.js";

const count = 24;
const pitch = 1920 / count;

/** Phase of the travelling wave at horizontal position `x`; words and stripes share it. */
export function wavePhase(x: number | string): string {
  return `(${x}) * 0.0075 - frame * 0.3`;
}

function amplitude(peak: number): string {
  return `${tween(0, peak, beats.swap + 4, 14, "out_back")} * ${tween(1, 0.35, beats.surge - 6, 8)}`;
}

/** The baseline breaks into a row of stripes that hang from it and ripple. */
export function stripes(composition: Composition) {
  return Array.from({ length: count }, (_, index) => {
    const x = index * pitch;
    return rectangle(composition, {
      width: pitch - 10,
      height: expression(
        `14 + ${amplitude(150)} * (0.55 + 0.45 * sin(${wavePhase(x + pitch / 2)}))`,
      ),
      position: [x + 5, stage.line + 7],
      fill_paint: index % 4 === 3 ? palette.ink : palette.orange,
      opacity: expression(between(beats.swap, beats.surge + 34)),
      motion_blur: 180,
    });
  });
}

/** Each stripe surges into a full-height column; together they become the blue field. */
export function columns(composition: Composition) {
  return Array.from({ length: count }, (_, index) => {
    const start = beats.surge + index * 0.75;
    const up = tween(0, stage.line + 40, start, 13, "in_out_cubic");
    const down = tween(0, 1080 - stage.line + 40, start + 2, 12, "out_cubic");
    return rectangle(composition, {
      width: expression(tween(pitch - 10, pitch + 2, start + 4, 8)),
      height: expression(`14 + ${up} + ${down}`),
      position: expression(
        `vec2(${index * pitch + 5} - ${tween(0, 6, start + 4, 8)}, ${stage.line} - ${up})`,
      ),
      fill_paint: palette.blue,
      opacity: expression(between(beats.surge, beats.dash + 34)),
      motion_blur: 180,
    });
  });
}
