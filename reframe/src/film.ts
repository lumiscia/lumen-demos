import { composition, nodes as n } from "@lumiscia/lumen-shared";

import { assets, SOURCE } from "./assets.js";
import { cutOverlay } from "./components/cut-overlay.js";
import { reframedClip } from "./components/reframed-clip.js";
import { sourceChip } from "./components/source-chip.js";
import { CUTS } from "./cuts.js";
import { stack } from "./lib/draw.js";
import { GROUND, H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";

/**
 * The source clip splitting from full frame into every cut side by side, each with its own
 * crop, grade and overlay, then joining back into the full frame for the loop.
 */
export function createFilm() {
  const clip = n.media_in({ source: SOURCE });
  // Drawn last to first, so the first cut to leave sits on top while they share the frame.
  const clips = [...CUTS].reverse().map((cut) => reframedClip(clip, cut));
  return composition({
    assets,
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Reframe",
      description: "One generated clip reframed, graded and captioned for reels, feed and YouTube.",
    },
    root: stack(n.background({ paint: GROUND }), ...clips, ...CUTS.map(cutOverlay), sourceChip()),
  });
}
