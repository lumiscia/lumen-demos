import { composition } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";
import { agentCard } from "./components/agent-card.js";
import { backdrop } from "./components/backdrop.js";
import { lowerThird } from "./components/lower-third.js";
import { walkthrough } from "./components/walkthrough.js";
import type { Listing } from "./data.js";
import { stack } from "./lib/draw.js";
import { SHOTS } from "./shots.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/** The listing film for one row: the walkthrough, then the lower third and the agent card over it. */
export function createFilm(row: Listing) {
  return composition({
    assets,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Listing",
      description: `A just-listed video for ${row.address}, rendered from one listing row.`,
    },
    root: stack(walkthrough(SHOTS), backdrop(), lowerThird(row), agentCard(row)),
  });
}
