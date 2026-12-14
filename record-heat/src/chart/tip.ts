import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { drawn } from "../beats.js";
import { circle, type Drawing, type Raster } from "../components/draw.js";
import { FIRST, LATEST } from "../facts.js";
import { ramp } from "../lib/ramp.js";
import { FIGURES, INK, SANS } from "../theme.js";
import { acrossYears, PLOT } from "./scale.js";

/** Where the drawn line ends. */
const tipX = e.lerp(PLOT.left, PLOT.right, drawn);
const tipY = acrossYears(drawn, (p) => p.y);

/** 1 while the line is being drawn, gone before the record dot lands. */
const drawing = ramp(drawn, 0, 0.01).sub(ramp(drawn, 0.96, 0.03));

/** A small ink dot leading the line as it draws. */
export function tipDot(): Drawing {
  return n.fill_2d({ geometry: circle(tipX, tipY, 10), paint: INK, opacity: drawing });
}

/** The year the line has reached, riding above its end while it draws. */
export function tipYear(): Raster {
  return n.text({
    content: e.format(e.floor(drawn.mul(LATEST.year - FIRST.year).add(FIRST.year)), 0),
    font_family: SANS,
    font_size: 24,
    font_weight: 600,
    font_features: FIGURES,
    color: INK,
    alignment_horizontal: "center",
    alignment_vertical: "bottom",
    position: e.vec2(tipX, tipY.sub(18)),
    opacity: drawing,
  });
}
