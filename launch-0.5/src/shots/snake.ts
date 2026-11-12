import {
  defineComposition,
  max,
  nodes as n,
  pathAngle,
  pathPoint,
  progress,
} from "@lumiscia/lumen-shared";
import { confetti } from "../components/confetti.js";
import { bg, path, stack } from "../components/layers.js";
import { alpha, GREEN, INK, MINT, ORANGE, PAPER, PEACH, PINK, YELLOW } from "../theme.js";

const WIRE =
  "M -200 900 C 320 900 420 190 860 190 C 1290 190 1330 880 1010 880 C 690 880 770 160 1240 160 C 1650 160 1700 700 2140 560";

/** A stroke sliding along a looping wire, led by a block that follows the path. */
export const snake = defineComposition({
  name: "snake",
  build: () => {
    const u = progress(-4, 46).mul(0.93).add(0.12);
    const ghost = path(WIRE, { stroke: alpha(PAPER, 0.3), width: 2.5, stroke_dash: [2, 12] });
    const body = path(WIRE, {
      stroke: PINK,
      width: 62,
      trim_start: max(0, u.sub(0.36)),
      trim_end: u,
    });
    const head = n.shape({
      geometry_kind: "rectangle",
      position: pathPoint(WIRE, u).sub([54, 54]),
      width: 108,
      height: 108,
      border_radius: 26,
      anchor: [54, 54],
      rotation: pathAngle(WIRE, u),
      fill_paint: ORANGE,
    });
    return stack(
      bg(INK),
      confetti({ seed: 40, count: 46, colors: [YELLOW, MINT, PEACH, GREEN] }),
      ghost,
      n.motion_blur({ samples: 8, source: stack(body, head) }),
    );
  },
});
