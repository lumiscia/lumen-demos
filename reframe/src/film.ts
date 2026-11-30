import { Composition, nodes as n } from "@lumiscia/lumen-sdk";

import { cutOverlay } from "./components/cut-overlay.js";
import { reframedClip } from "./components/reframed-clip.js";
import { sourceChip } from "./components/source-chip.js";
import { CUTS } from "./cuts.js";
import { stack } from "./lib/draw.js";
import { SOURCE } from "./source.js";
import { GROUND, H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/**
 * The source clip splitting from full frame into every cut side by side, each with its own
 * crop, grade and overlay, then joining back into the full frame for the loop.
 */
export function createFilm(): Composition {
  const clip = n.media_in({ kind: "video", source: SOURCE.path });
  // Drawn last to first, so the first cut to leave sits on top while they share the frame.
  const clips = [...CUTS].reverse().map((cut) => reframedClip(clip, cut));
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Reframe",
      description: "One generated clip reframed, graded and captioned for reels, feed and YouTube.",
    },
  }).addOutput(
    stack(n.background({ paint: GROUND }), ...clips, ...CUTS.map(cutOverlay), sourceChip()),
  );
}
