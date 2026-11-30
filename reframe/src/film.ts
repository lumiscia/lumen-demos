import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { reframe, type Format } from "./format.js";
import { feed, label, reels, sourceChip, youtube } from "./overlays.js";
import { CLIP, FPS, FRAMES, GROUND, H, W } from "./theme.js";

const REELS: Format = {
  box: { x: 96, y: 130, w: 461, h: 820 },
  focus: [640, 360],
  radius: 22,
  saturation: 1.25,
  lightness: 0,
  lag: 0,
};

const FEED: Format = {
  box: { x: 605, y: 305, w: 470, h: 470 },
  focus: [640, 360],
  radius: 18,
  saturation: 0.45,
  lightness: 0.04,
  lag: 4,
};

const YOUTUBE: Format = {
  box: { x: 1123, y: 343, w: 700, h: 394 },
  focus: [640, 360],
  radius: 14,
  saturation: 1,
  lightness: 0,
  lag: 8,
};

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Reframe",
      description: "One generated clip reframed, graded and captioned for reels, feed and YouTube.",
    },
  });
  const clip = n.media_in({ kind: "video", source: CLIP.source });
  // Drawn last to first so the reels cut, which leaves first, sits on top at full frame.
  return composition.addOutput(
    n.raster_multimerge({
      layers: [
        n.background({ paint: GROUND }),
        reframe(clip, YOUTUBE),
        reframe(clip, FEED),
        reframe(clip, REELS),
        reels(REELS.box, REELS.lag),
        feed(FEED.box, FEED.lag),
        youtube(YOUTUBE.box, YOUTUBE.lag),
        label(REELS.box, "9:16  reels", REELS.lag),
        label(FEED.box, "1:1  feed", FEED.lag),
        label(YOUTUBE.box, "16:9  youtube", YOUTUBE.lag),
        sourceChip(),
      ],
    }),
  );
}
