import { composition, nodes as n, type Composition } from "@lumiscia/lumen-shared";

import { FPS, FRAMES } from "./beats.js";
import { axes } from "./chart/axes.js";
import { bars } from "./chart/bars.js";
import { coldestCallout, coldestMark } from "./chart/coldest.js";
import { grid } from "./chart/grid.js";
import { dataLine } from "./chart/line.js";
import { recordCallout, recordMark } from "./chart/record.js";
import { tipDot, tipYear } from "./chart/tip.js";
import { render, stack } from "./components/draw.js";
import { credit, heading } from "./copy.js";
import { RECORD } from "./facts.js";
import { fonts, H, PAPER, W } from "./theme.js";

/** Every mark of the chart in one `render_2d` pass, with the type set over it. */
export function createFilm(): Composition {
  const chart = render(grid(), bars(), dataLine(), tipDot(), coldestMark(), recordMark());
  return composition({
    assets: fonts,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Record heat",
      description: `NASA GISTEMP global temperature anomalies drawn year by year to ${RECORD.year}, the warmest on record.`,
    },
    root: stack(
      n.background({ paint: PAPER }),
      chart,
      ...axes(),
      tipYear(),
      coldestCallout(),
      ...recordCallout(),
      ...heading(),
      credit(),
    ),
  });
}
