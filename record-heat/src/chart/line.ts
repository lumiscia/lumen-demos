import { nodes as n } from "@lumiscia/lumen-shared";

import { drawn, erased } from "../beats.js";
import type { Drawing } from "../components/draw.js";
import { INK } from "../theme.js";
import { acrossYears, LINE_PATH } from "./scale.js";

/** The anomaly line, drawn on to the year `drawn` reaches and wiped off to the one `erased` does. */
export function dataLine(): Drawing {
  return n.stroke_2d({
    geometry: n.path_2d({ data: LINE_PATH }),
    paint: INK,
    width: 3,
    trim_start: acrossYears(erased, (p) => p.along),
    trim_end: acrossYears(drawn, (p) => p.along),
  });
}
