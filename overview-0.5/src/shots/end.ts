import { ease, frame, glyph, mod, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { move } from "../components/motion.js";
import { stack, white } from "../components/layers.js";
import { rect } from "../components/shapes.js";
import { wipe } from "../components/wipe.js";
import { measure, top } from "../lib/measure.js";
import { flag } from "../lib/signals.js";
import { BLACK, MONO, SERIF, W, type Hex } from "../theme.js";
import { beat } from "../timing.js";
import type { Shot } from "./shot.js";

const WIPE = 10;
const ADDRESS = "github.com/lumiscia/lumen-oss";

/** A centred line of small type that rises into place from frame `at`. */
function small(content: string, y: number, size: number, color: Hex, at: number) {
  return n.text({
    content,
    font_family: MONO,
    font_size: size,
    color,
    position: vec2(0, tween(y + 22, y, at, 30, ease.outExpo)),
    max_width: W,
    alignment_horizontal: "center",
    opacity: tween(0, 1, at, 24, ease.outCubic),
  });
}

/** The name, as the melody comes in. */
export const end: Shot = {
  name: "end",
  sixteenths: 65,
  enter: WIPE,
  build(t) {
    const size = 300;
    const base = 600;
    const { width } = measure("Lumen", size, 400, SERIF);
    // Each letter rises four frames after the one before it.
    const rise = glyph.mul(4).add(beat(t, 1) - 2);
    const risen = ease(ease.outExpo, frame.sub(rise).div(36).clamp(0, 1));
    const word = n.text({
      content: "Lumen",
      font_family: SERIF,
      font_size: size,
      color: BLACK,
      position: [(W - width) / 2, top(base, size)],
      glyph_offset: vec2(0, risen.oneMinus().mul(size * 0.5)),
      glyph_opacity: flag(frame.gte(rise)),
      font_features: { liga: 0 },
    });
    const linked = beat(t, 9);
    const half = measure(ADDRESS, 30, 500, MONO).width / 2;
    const card = stack(
      white(),
      word,
      small(ADDRESS, 712, 30, BLACK, linked),
      // A cursor after the address, blinking on the beat.
      rect({
        x: W / 2 + half + 10,
        y: 716,
        width: 16,
        height: 30,
        fill: BLACK,
        opacity: flag(frame.gte(linked + 24).and(mod(frame.sub(linked), 42).lt(21))),
      }),
      small(
        "Every frame of this film is one JSON file, written with the Lumen SDK and rendered by Lumen.",
        962,
        24,
        "#00000099",
        beat(t, 17),
      ),
    );
    // The card drifts toward the camera until the film ends.
    return wipe(move(card, { scale: tween(1, 1.05, 0, t.frames, ease.outQuad) }), WIPE);
  },
};
