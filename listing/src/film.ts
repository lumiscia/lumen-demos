import { Composition } from "@lumiscia/lumen-sdk";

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
export function createFilm(row: Listing): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Listing",
      description: `A just-listed video for ${row.address}, rendered from one listing row.`,
    },
  }).addOutput(stack(walkthrough(SHOTS), backdrop(), lowerThird(row), agentCard(row)));
}
