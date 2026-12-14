import { expressions as e, nodes as n, type GradientPaint } from "@lumiscia/lumen-shared";

import { fill, rect, render, stack, type Raster } from "../lib/draw.js";
import { settle } from "../lib/motion.js";
import type { Window } from "../lib/window.js";
import { MONO, SERIF, SOFT_WHITE, WHITE } from "../theme.js";

const SHADE: GradientPaint = {
  type: "linear",
  start: [0.5, 0],
  end: [0.5, 1],
  stops: [
    [0, "#00000000"],
    [1, "#000000A6"],
  ],
};

/** Feed: a shade along the bottom, and the episode and title rising into place over it. */
export function feedOverlay(window: Window, enter: number): Raster {
  const shadeH = window.h / 2;
  const bottom = window.y + window.h;
  const lift = settle(enter, 18);
  return stack(
    render(fill(rect(window.x, bottom - shadeH, window.w, shadeH, window.radius), SHADE)),
    n.text({
      content: "EP. 04",
      font_family: MONO,
      font_size: 18,
      letter_spacing: 2,
      color: SOFT_WHITE,
      position: e.vec2(window.x + 30, lift.add(bottom - 142)),
    }),
    n.text({
      content: "after hours",
      font_family: SERIF,
      font_style: "italic",
      font_size: 76,
      color: WHITE,
      position: e.vec2(window.x + 28, lift.add(bottom - 104)),
    }),
  );
}
