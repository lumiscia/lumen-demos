import { Composition } from "@lumiscia/lumen-sdk";

import { stack } from "./components/draw.js";
import { sheet } from "./components/sheet.js";
import { RECAP } from "./data.js";
import { distance } from "./shots/distance.js";
import { route } from "./shots/route.js";
import { share } from "./shots/share.js";
import { streak } from "./shots/streak.js";
import { DAY, FLARE, H, NIGHT, W } from "./theme.js";
import { DISTANCE_AT, FPS, FRAMES, ROUTE_AT, SHARE_AT, STREAK_AT } from "./timing.js";

/** The four beats, each on a sheet that slides up over the one before. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Recap",
      description: `${RECAP.name}'s ${RECAP.year} on Stride, rendered from one row of her running data.`,
    },
  }).addOutput(
    stack(
      sheet({ palette: NIGHT, content: distance(DISTANCE_AT), leaveAt: STREAK_AT }),
      sheet({ palette: FLARE, content: streak(STREAK_AT), enterAt: STREAK_AT, leaveAt: ROUTE_AT }),
      sheet({ palette: DAY, content: route(ROUTE_AT), enterAt: ROUTE_AT, leaveAt: SHARE_AT }),
      sheet({ palette: NIGHT, content: share(SHARE_AT), enterAt: SHARE_AT }),
    ),
  );
}
