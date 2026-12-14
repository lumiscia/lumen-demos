import { expressions as e } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { times } from "../../lib/num.js";
import { canvas, palette } from "../../theme.js";
import { beats, stage, surgeAt } from "../timing.js";

const count = 24;
const pitch = canvas.width / count;

/** Phase of the travelling wave at horizontal position `x`; words and stripes share it. */
export function wavePhase(x: Num) {
  return e.frame.mul(-0.3).add(times(x, 0.0075));
}

function amplitude(peak: number) {
  return e
    .tween(0, peak, beats.swap + 4, 14, "out_back")
    .mul(e.tween(1, 0.35, beats.surge - 6, 8, "out_cubic"));
}

/** The baseline breaks into a row of stripes that hang from it and ripple. */
export function stripes(): Drawing[] {
  return Array.from({ length: count }, (_, index) => {
    const x = index * pitch;
    const swing = e
      .sin(wavePhase(x + pitch / 2))
      .mul(0.45)
      .add(0.55);
    return rect(
      {
        width: pitch - 10,
        height: amplitude(150).mul(swing).add(14),
        position: [x + 5, stage.line + 7],
      },
      {
        fill: index % 4 === 3 ? palette.ink : palette.orange,
        opacity: between(beats.swap, beats.surge + 34),
      },
    );
  });
}

/** Each stripe surges into a full-height column; together they become the blue field. */
export function columns(): Drawing[] {
  return Array.from({ length: count }, (_, index) => {
    const start = surgeAt(index * 80);
    const up = e.tween(0, stage.line + 40, start, 13, "in_out_cubic");
    const down = e.tween(0, canvas.height - stage.line + 40, start + 2, 12, "out_cubic");
    const widen = e.tween(0, 6, start + 4, 8, "out_cubic");
    return rect(
      {
        width: e.tween(pitch - 10, pitch + 2, start + 4, 8, "out_cubic"),
        height: up.add(down).add(14),
        position: e.vec2(widen.mul(-1).add(index * pitch + 5), up.mul(-1).add(stage.line)),
      },
      { fill: palette.blue, opacity: between(beats.surge, beats.dash + 34) },
    );
  });
}
