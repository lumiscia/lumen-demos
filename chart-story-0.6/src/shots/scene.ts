import { nodes as n, type Expr } from "@lumiscia/lumen-shared";
import { bar } from "../components/bar.js";
import type { Camera } from "../components/camera.js";
import { caption } from "../components/caption.js";
import type { Layer } from "../components/sheet.js";
import { sleeve } from "../components/sleeve.js";
import { caption as line, MEASUREMENT } from "../data.js";
import { THICKNESS, type Chart } from "../lib/chart.js";
import type { Palette } from "../theme.js";
import { beat } from "../timing.js";

/** Everything the chart's world needs to be drawn in one palette. */
export interface Setting {
  readonly chart: Chart;
  readonly camera: Camera;
  readonly palette: Palette;
  /** Width of each crop bar, which the caption keeps inside. */
  readonly side: Expr<number>;
}

/** The chart over `ground` in `palette`: bars, the baseline sheet, their labels and the caption. */
export function scene({ chart, camera, palette, side }: Setting, ground: Layer): Layer {
  const drawn = chart.bars.map((item) => bar(item, camera, palette));
  const top = -THICKNESS / 2;
  const bottom = chart.span + THICKNESS / 2;
  return n.raster_multimerge({
    layers: [
      ground,
      ...drawn.flatMap((item) => item.paper),
      ...sleeve(camera, palette, top, bottom),
      ...drawn.flatMap((item) => item.labels),
      caption(line(MEASUREMENT), palette.ink, side, beat(3)),
    ],
  });
}
