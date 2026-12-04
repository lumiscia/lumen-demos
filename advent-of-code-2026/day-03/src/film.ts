import { Composition } from "@lumiscia/lumen-sdk";

import { stack } from "./lib/nodes.js";
import { stage } from "./scenes/stage.js";
import { tag } from "./scenes/tag.js";
import { text } from "./scenes/text.js";
import { H, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";
import { VOICE } from "./voice.js";

/** Advent of Code 2026, day 3, part 1 on the public example: the squares in a forest, strung with lights. */
export function createFilm(): Composition {
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Advent of Code 2026, day 3",
      description:
        "The puzzle's example forest as christmas trees in the snow: each square with a tree at all four corners is strung with lights, four small and one big, for 5.",
    },
  })
    .addAudioTrack({ id: "voice", name: "Voice" })
    .addAudio({
      source: VOICE.source,
      startSeconds: 0,
      durationSeconds: VOICE.seconds,
      trackId: "voice",
    })
    .addOutput(stack(stage(), tag(), text()));
}
