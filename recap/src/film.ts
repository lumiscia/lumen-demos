import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { RECAP } from "./data.js";
import { distance } from "./distance.js";
import { route } from "./route.js";
import { share } from "./share.js";
import { sheet } from "./sheet.js";
import { streak } from "./streak.js";
import {
  DISTANCE_AT,
  FPS,
  FRAMES,
  H,
  INK,
  PAPER,
  ROUTE_AT,
  SHARE_AT,
  SIGNAL,
  STREAK_AT,
  W,
} from "./theme.js";

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Recap",
      description: `${RECAP.name}'s ${RECAP.year} on Stride, rendered from one row of her running data.`,
    },
  });
  return composition.addOutput(
    n.raster_multimerge({
      layers: [
        sheet({
          ground: INK,
          ink: PAPER,
          accent: SIGNAL,
          content: distance(DISTANCE_AT),
          leaveAt: STREAK_AT,
        }),
        sheet({
          ground: SIGNAL,
          ink: INK,
          accent: INK,
          content: streak(STREAK_AT),
          enterAt: STREAK_AT,
          leaveAt: ROUTE_AT,
        }),
        sheet({
          ground: PAPER,
          ink: INK,
          accent: SIGNAL,
          content: route(ROUTE_AT),
          enterAt: ROUTE_AT,
          leaveAt: SHARE_AT,
        }),
        sheet({
          ground: INK,
          ink: PAPER,
          accent: SIGNAL,
          content: share(SHARE_AT),
          enterAt: SHARE_AT,
        }),
      ],
    }),
  );
}
