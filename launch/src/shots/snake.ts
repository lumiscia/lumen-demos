import {
  defineComposition,
  max,
  nodes as n,
  pathAngle,
  pathPoint,
  progress,
} from "@lumiscia/lumen-sdk";
import { confetti } from "../components/confetti.js";
import { fill, outline, render, stroke } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { alpha, GREEN, INK, MINT, ORANGE, PAPER, PEACH, PINK, YELLOW } from "../theme.js";

const WIRE =
  "M -200 900 C 320 900 420 190 860 190 C 1290 190 1330 880 1010 880 C 690 880 770 160 1240 160 C 1650 160 1700 700 2140 560";
const HEAD = 108;
const LENGTH = 0.36;

/** A stroke sliding along a looping wire, led by a block that follows the path. */
export const snake = defineComposition({
  name: "snake",
  build: () => {
    const u = progress(-4, 46).mul(0.93).add(0.12);
    const wire = outline(WIRE);
    const head = n.shape_2d({
      position: pathPoint(WIRE, u).sub([HEAD / 2, HEAD / 2]),
      width: HEAD,
      height: HEAD,
      border_radius: 26,
      anchor: [HEAD / 2, HEAD / 2],
      rotation: pathAngle(WIRE, u),
    });
    const body = stroke(wire, PINK, 62, { trim_start: max(0, u.sub(LENGTH)), trim_end: u });
    return stack(
      bg(INK),
      render(
        confetti({ seed: 40, count: 46, colors: [YELLOW, MINT, PEACH, GREEN] }),
        stroke(wire, alpha(PAPER, 0.3), 2.5, { dash: [2, 12] }),
      ),
      n.motion_blur({ samples: 8, source: render(body, fill(head, ORANGE)) }),
    );
  },
});
