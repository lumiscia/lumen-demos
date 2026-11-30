import {
  defineComposition,
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  type Vec2,
} from "@lumiscia/lumen-sdk";
import {
  fill,
  group,
  outline,
  render,
  shadowed,
  stroke,
  type ShadowOptions,
} from "../../components/draw.js";
import { bg, stack } from "../../components/raster.js";
import { nonEmpty } from "../../lib/keys.js";
import { RUN } from "../../lib/marble/run.js";
import { BALL_R as R } from "../../lib/marble/track.js";
import { FOREST, H, ORANGE, W } from "../../theme.js";
import { contraption } from "./contraption.js";
import { lamps } from "./lamps.js";

const SHADOW: ShadowOptions = { dx: 6, dy: 9, radius: 10, opacity: 0.34 };
const ROUND: Vec2 = [1, 1];
const DOT_PITCH = 80;

/** One take: a ball runs a paper contraption and switches on every lamp it passes. */
export const marble = defineComposition({
  name: "marble",
  build: () => {
    const { pad, cup } = RUN;
    const rows = [];
    for (let y = DOT_PITCH / 2; y < H; y += DOT_PITCH) rows.push(`M 40 ${y} L ${W} ${y}`);
    const dots = stroke(outline(rows.join(" ")), "#155a45", 10, { dash: [0, DOT_PITCH] });

    const course = RUN.path.map(([f, x, y]) => key(f, [x - R, y - R]));
    const squash = keyframes(
      frame,
      ease.inOutQuad,
      key(pad.frame - 2, ROUND),
      key(pad.frame, [1.22, 0.78]),
      key(pad.frame + 4, [0.93, 1.07]),
      key(pad.frame + 9, ROUND),
      key(cup.frame - 1, ROUND),
      key(cup.frame + 1, [1.2, 0.8]),
      key(cup.frame + 6, [0.96, 1.04]),
      key(cup.frame + 12, ROUND),
    );
    const ball = n.shape_2d({
      geometry_kind: "ellipse",
      position: keyframes(frame, ...nonEmpty(course)),
      width: 2 * R,
      height: 2 * R,
      anchor: [R, 2 * R],
      scale: squash,
    });

    const { still, plate, front } = contraption();
    const { sockets, lit, halo } = lamps();
    const moving = render(shadowed(group(plate, fill(ball, ORANGE), front), SHADOW));
    return stack(
      bg(FOREST),
      render(dots, sockets, shadowed(still, SHADOW)),
      halo,
      lit,
      n.motion_blur({ samples: 12, source: moving }),
    );
  },
});
