import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { present } from "../beats.js";
import { group, type Drawing } from "../components/draw.js";
import { COOL, WARM } from "../theme.js";
import { POINTS, STEP, ZERO_Y, type Point } from "./scale.js";

const WIDTH = Math.max(2, STEP * 0.62);

/** One year's bar from the baseline, grown and faded in as the line passes it. */
function bar(p: Point): Drawing {
  const height = Math.max(1, Math.abs(p.y - ZERO_Y));
  const warm = p.anomaly >= 0;
  const shown = present(p.share);
  return n.fill_2d({
    geometry: n.shape_2d({
      position: [p.x - WIDTH / 2, warm ? ZERO_Y - height : ZERO_Y],
      anchor: [WIDTH / 2, warm ? height : 0],
      width: WIDTH,
      height,
      scale: e.vec2(1, shown),
    }),
    paint: warm ? WARM : COOL,
    opacity: shown.mul(warm ? 0.3 : 0.36),
  });
}

/** A faint bar per year, cool below zero and warm above. */
export function bars(): Drawing {
  return group(...POINTS.map(bar));
}
