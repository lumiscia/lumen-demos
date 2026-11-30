import { ease, frame, sin, tween, vec2 } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { between } from "../../lib/clock.js";
import { times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { beats, stage } from "../timing.js";

const count = 24;
const pitch = 1920 / count;

/** Phase of the travelling wave at horizontal position `x`; words and stripes share it. */
export function wavePhase(x: Num) {
  return frame.mul(-0.3).add(times(x, 0.0075));
}

function amplitude(peak: number) {
  return tween(0, peak, beats.swap + 4, 14, ease.outBack).mul(
    tween(1, 0.35, beats.surge - 6, 8, ease.outCubic),
  );
}

/** The baseline breaks into a row of stripes that hang from it and ripple. */
export function stripes() {
  return Array.from({ length: count }, (_, index) => {
    const x = index * pitch;
    return rect({
      width: pitch - 10,
      height: amplitude(150)
        .mul(
          sin(wavePhase(x + pitch / 2))
            .mul(0.45)
            .add(0.55),
        )
        .add(14),
      position: [x + 5, stage.line + 7],
      fill_paint: index % 4 === 3 ? palette.ink : palette.orange,
      opacity: between(beats.swap, beats.surge + 34),
      motion_blur: 180,
    });
  });
}

/** Each stripe surges into a full-height column; together they become the blue field. */
export function columns() {
  return Array.from({ length: count }, (_, index) => {
    const start = beats.surge + index * 0.75;
    const up = tween(0, stage.line + 40, start, 13, ease.inOutCubic);
    const down = tween(0, 1080 - stage.line + 40, start + 2, 12, ease.outCubic);
    return rect({
      width: tween(pitch - 10, pitch + 2, start + 4, 8, ease.outCubic),
      height: up.add(down).add(14),
      position: vec2(
        tween(0, 6, start + 4, 8, ease.outCubic)
          .mul(-1)
          .add(index * pitch + 5),
        up.mul(-1).add(stage.line),
      ),
      fill_paint: palette.blue,
      opacity: between(beats.surge, beats.dash + 34),
      motion_blur: 180,
    });
  });
}
