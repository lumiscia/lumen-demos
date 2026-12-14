import { audioClip, composition } from "@lumiscia/lumen-shared";

import { stack } from "./lib/nodes.js";
import { stage } from "./scenes/stage.js";
import { tag } from "./scenes/tag.js";
import { text } from "./scenes/text.js";
import { FONTS, H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";
import { SOUNDS, VOICE } from "./voice.js";

/** Advent of Code 2026, day 3, part 1 on the public example: the squares in a forest, strung with lights. */
export function createFilm() {
  return composition({
    assets: { ...FONTS, ...SOUNDS },
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 3",
      description:
        "The puzzle's example forest as christmas trees in the snow: each square with a tree at all four corners is strung with lights, four small and one big, for 5.",
    },
    root: stack(stage(), tag(), text()),
    audio: {
      tracks: [{ id: "voice", name: "Voice" }],
      clips: [audioClip({ source: VOICE.source, track_id: "voice" })],
    },
  });
}
