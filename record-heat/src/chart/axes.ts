import { nodes as n } from "@lumiscia/lumen-shared";

import type { Raster } from "../components/draw.js";
import { FIRST, LATEST } from "../facts.js";
import { signed } from "../lib/signed.js";
import { FIGURES, MUTED, SANS } from "../theme.js";
import { GRID_TICKS } from "./grid.js";
import { PLOT, x, y, ZERO_Y } from "./scale.js";

const label = { font_family: SANS, font_size: 22, font_features: FIGURES, color: MUTED };

/** °C labels left of the plot, with the unit on the top one. */
function anomalyLabels(): Raster[] {
  const ticks = [0, ...GRID_TICKS];
  const top = Math.max(...ticks);
  return ticks.map((tick) =>
    n.text({
      ...label,
      content: tick === top ? `${signed(tick, 1)} °C` : signed(tick, 1),
      alignment_horizontal: "right",
      alignment_vertical: "middle",
      position: [PLOT.left - 16, y(tick)],
    }),
  );
}

/** A label every 20 years under the plot. */
function yearLabels(): Raster[] {
  const years: number[] = [];
  for (let year = Math.ceil(FIRST.year / 20) * 20; year <= LATEST.year; year += 20)
    years.push(year);
  return years.map((year) =>
    n.text({
      ...label,
      content: String(year),
      alignment_horizontal: "center",
      position: [x(year), PLOT.bottom + 18],
    }),
  );
}

export function axes(): Raster[] {
  const baseline = n.text({
    ...label,
    content: "1951–1980 average",
    font_size: 20,
    position: [PLOT.left + 6, ZERO_Y - 30],
  });
  return [...anomalyLabels(), ...yearLabels(), baseline];
}
