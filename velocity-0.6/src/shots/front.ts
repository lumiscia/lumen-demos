import { frame } from "@lumiscia/lumen-shared";
import { arrival, through } from "../components/enter.js";
import { cover, footage, SKATER_FRONT } from "../components/footage.js";
import { framed } from "../components/frame.js";
import { ground } from "../components/ground.js";
import { stack, type Box } from "../components/layers.js";
import { drift } from "../components/motion.js";
import { print } from "../components/print.js";
import { filmed, type Camera, type Point } from "../components/view.js";
import { box } from "../lib/forms.js";
import { CHERRY as P, ULTRAMARINE } from "../theme.js";
import { FRONT } from "../timing.js";
import type { Shot } from "./shot.js";

const OPENING: Box = { cx: 960, cy: 540, w: 600, h: 750 };
const PIVOT: Point = [OPENING.cx, OPENING.cy];
const MAT = 60;
const LENGTH = FRONT.end - FRONT.start;
const HIT = FRONT.hit - FRONT.start;

/** The skater rolling at the camera in red and cream, looking up on the hit. */
export const front: Shot = {
  name: "front",
  passage: FRONT,
  build: () => {
    const enter = arrival(PIVOT, { x: 1410, y: 760, scale: 0.3, rotate: 9 });
    const camera: Camera = {
      rotate: drift(7, 1.5, LENGTH),
      scale: drift(0.94, 1.02, LENGTH),
    };
    const film = print(
      footage(
        SKATER_FRONT,
        { from: 21, slow: 0.45, ramps: [{ peak: HIT, frames: 40, gain: 26 }] },
        { frames: 6, samples: 5, shutter: 240 },
      ),
      { shadow: P.second, mid: P.ground, light: P.ink },
      { range: [0.04, 0.64, 0.8] },
    );
    const picture = framed(
      cover(film, SKATER_FRONT, { ...OPENING, zoom: 1.3, focus: [930, 470] }),
      { opening: OPENING, border: 16, moulding: P.ink, shadow: P.second },
    );
    const field = ground({
      ground: P.ground,
      deep: P.deep,
      ink: P.ink,
      kind: "contours",
      centre: [240, 1200],
      tilt: -32,
      cell: 44,
      weight: 3,
      strength: 0.22,
      phase: frame.mul(0.03),
      pivot: PIVOT,
      view: enter.view,
    });
    return through(stack(field, filmed(picture, PIVOT, camera, enter.view)), enter, {
      window: box(OPENING.w + 2 * MAT, OPENING.h + 2 * MAT),
      cover: 3.6,
      camera,
      moulding: ULTRAMARINE.ink,
      border: 30,
      shadow: ULTRAMARINE.deep,
    });
  },
};
