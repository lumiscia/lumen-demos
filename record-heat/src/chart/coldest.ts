import { nodes as n } from "@lumiscia/lumen-shared";

import { drawn, leaving } from "../beats.js";
import { circle, group, type Drawing, type Raster } from "../components/draw.js";
import { COLDEST } from "../facts.js";
import { ramp } from "../lib/ramp.js";
import { signed } from "../lib/signed.js";
import { COOL, FIGURES, INK, PAPER, SANS } from "../theme.js";
import { pointOf } from "./scale.js";

const point = pointOf(COLDEST.year);

/** The coldest year's dot, placed as the line passes it. */
export function coldestMark(): Drawing {
  const dot = circle(point.x, point.y, 14, ramp(drawn, point.share, 0.03).mul(leaving));
  return group(
    n.fill_2d({ geometry: dot, paint: COOL }),
    n.stroke_2d({ geometry: dot, paint: PAPER, width: 2 }),
  );
}

/** The coldest year's label, under its dot as the line passes it. */
export function coldestCallout(): Raster {
  return n.text({
    content: [
      { text: `${COLDEST.year}  `, font_weight: 600 },
      { text: `${signed(COLDEST.anomaly)} °C`, color: COOL },
    ],
    font_family: SANS,
    font_size: 22,
    font_weight: 500,
    font_features: FIGURES,
    color: INK,
    position: [point.x - 24, point.y + 16],
    opacity: ramp(drawn, point.share, 0.04).mul(leaving),
  });
}
