import { nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "./components/draw.js";
import { LATEST, RECENT_RUN, RECORD } from "./facts.js";
import { DEK, INK, MARGIN, MUTED, SANS, SERIF } from "./theme.js";

/** The headline and the dek under it. */
export function heading(): Raster[] {
  const runStart = LATEST.year - RECENT_RUN + 1;
  return [
    n.text({
      content: `${RECORD.year} was the warmest year on record`,
      font_family: SERIF,
      font_size: 88,
      color: INK,
      position: [MARGIN, 58],
    }),
    n.text({
      content: `Global surface temperature, compared with the 1951–1980 average. The ${RECENT_RUN} warmest years since records began are the last ${RECENT_RUN}, ${runStart}–${LATEST.year}.`,
      font_family: SANS,
      font_size: 29,
      line_height: 40,
      color: DEK,
      max_width: 1180,
      position: [MARGIN, 168],
    }),
  ];
}

export function credit(): Raster {
  return n.text({
    content: "Source: NASA GISTEMP v4 · anomaly vs 1951–1980 average",
    font_family: SANS,
    font_size: 21,
    color: MUTED,
    position: [MARGIN, 1012],
  });
}
