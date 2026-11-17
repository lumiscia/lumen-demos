import { frame, glyph, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";
import { arrival, through } from "../components/enter.js";
import { CROCUS_CLIP, footage } from "../components/footage.js";
import { ground } from "../components/ground.js";
import { pose, stack, type Raster } from "../components/layers.js";
import { drift, type Move } from "../components/motion.js";
import { print } from "../components/print.js";
import { filmed, type Camera, type Point } from "../components/view.js";
import { arch } from "../lib/forms.js";
import { CHERRY, MINT as P, SERIF } from "../theme.js";
import { CROCUS, LAND } from "../timing.js";
import type { Shot } from "./shot.js";

const PIVOT: Point = [960, 520];
/** The open flower's heart in the source, which sits on the pivot. */
const HEART: Point = [450, 330];
const LENGTH = CROCUS.end - CROCUS.start;
const HIT = CROCUS.hit - CROCUS.start;
/** A push into the flower's heart that runs past the last frame, so the piece ends travelling. */
const INTO_BLOOM: Move = { by: 0.3, start: HIT + 16, frames: 100, ease: "in_out_sine" };

/** The word, large behind the flower, set letter by letter from just after the hit. */
function word(): Raster {
  const set = tween(0, 1, glyph.mul(4).add(HIT + 6), 30, LAND);
  const left = set.mul(-1).add(1);
  return n.text({
    content: "bloom",
    font_family: SERIF,
    font_style: "italic",
    font_weight: 480,
    font_size: 440,
    color: P.ink,
    position: vec2(drift(500, 400, LENGTH), 600),
    rotation: -7,
    glyph_offset: vec2(left.mul(-30), left.mul(90)),
    glyph_rotation: left.mul(14),
    glyph_opacity: set,
  });
}

/** The crocus opening on mint, the time ramp bursting it open on the hit. */
export const crocus: Shot = {
  name: "crocus",
  passage: CROCUS,
  build: () => {
    const enter = arrival(PIVOT, { x: 610, y: 350, scale: 0.3, rotate: -8 });
    const camera: Camera = {
      rotate: drift(-5, 2, LENGTH),
      scale: drift(0.92, 1.03, LENGTH, INTO_BLOOM),
    };
    const flower = print(
      footage(
        CROCUS_CLIP,
        { from: 8, slow: 0.6, ramps: [{ peak: HIT, frames: 56, gain: 125 }] },
        { frames: 8, samples: 5, shutter: 240 },
      ),
      { shadow: P.ink, mid: P.accent, light: P.second },
      { range: [0.08, 0.85, 0.9], key: [0.03, 0.12], edge: 0.08 },
    );
    const placed = pose(flower, {
      pivot: HEART,
      x: PIVOT[0] - HEART[0],
      y: PIVOT[1] - HEART[1],
      scale: 1.5,
    });
    const field = ground({
      ground: P.ground,
      deep: P.deep,
      ink: P.deep,
      kind: "rays",
      centre: [PIVOT[0], PIVOT[1] - 20],
      tilt: 70,
      cell: 26,
      strength: 0.85,
      phase: frame.mul(0.009),
      pivot: PIVOT,
      view: enter.view,
    });
    const scene = stack(field, filmed(stack(word(), placed), PIVOT, camera, enter.view));
    return through(scene, enter, {
      window: arch(560, 760),
      cover: 4.2,
      camera,
      moulding: CHERRY.ink,
      border: 30,
      shadow: CHERRY.second,
    });
  },
};
