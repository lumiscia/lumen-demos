import { frame, key, keyframes, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";
import { cover, footage, SKATER_BOWL } from "../components/footage.js";
import { framed } from "../components/frame.js";
import { ground } from "../components/ground.js";
import { pose, stack, type Box, type Raster } from "../components/layers.js";
import { drift } from "../components/motion.js";
import { print } from "../components/print.js";
import { DISPLAY, ULTRAMARINE as P } from "../theme.js";
import { BOWL, LAND } from "../timing.js";
import type { Shot } from "./shot.js";

const OPENING: Box = { cx: 930, cy: 520, w: 1120, h: 630 };
const LENGTH = BOWL.end - BOWL.start;
const HIT = BOWL.hit - BOWL.start;
/** The frame is already landing when the piece starts. */
const LANDING = { start: -6, frames: 60, ease: LAND } as const;

/** The word, cropped huge in the deep blue, sliding behind the frame. */
function word(): Raster {
  return n.text({
    content: "DROP",
    font_family: DISPLAY,
    font_size: 1060,
    letter_spacing: -10,
    color: P.deep,
    opacity: 0.7,
    position: vec2(tween(-60, -300, 0, LENGTH), -250),
    rotation: -9,
  });
}

/** The bowl in blue and cream: the skater carves the far wall, drops in on the hit, and rolls on slow. */
export const bowl: Shot = {
  name: "bowl",
  passage: BOWL,
  build: () => {
    const film = print(
      footage(
        SKATER_BOWL,
        { from: 80, slow: 0.5, ramps: [{ peak: HIT, frames: 40, gain: 55 }] },
        { frames: 6, samples: 5, shutter: 240 },
      ),
      { shadow: P.deep, mid: P.ground, light: P.ink },
      { range: [0.02, 0.62, 0.8] },
    );
    const follow = keyframes(
      frame,
      "in_out_sine",
      key(0, 820),
      key(HIT + 6, 640),
      key(LENGTH, 1150),
    );
    const picture = framed(
      cover(film, SKATER_BOWL, { ...OPENING, zoom: 1.6, focus: [follow, 590] }),
      { opening: OPENING, border: 16, moulding: P.ink, shadow: P.deep },
    );
    const camera = pose(picture, {
      pivot: [OPENING.cx, OPENING.cy],
      x: drift(70, -30, LENGTH),
      y: drift(40, -10, LENGTH, { ...LANDING, by: -20 }),
      scale: drift(0.8, 0.9, LENGTH, { ...LANDING, by: 0.06 }),
      rotate: drift(-12, -6, LENGTH, { ...LANDING, by: 4 }),
    });
    const field = ground({
      ground: P.ground,
      deep: P.deep,
      ink: P.ink,
      kind: "dots",
      centre: [960, 540],
      tilt: 35,
      turn: tween(-13, -8, 0, LENGTH),
      cell: 30,
      strength: 0.2,
      phase: frame.mul(0.04),
    });
    return stack(field, word(), camera);
  },
};
