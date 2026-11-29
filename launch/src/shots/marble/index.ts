import {
  defineComposition,
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  type Vec2,
} from "@lumiscia/lumen-shared";
import { shadow } from "../../components/effects.js";
import { bg, path, stack } from "../../components/layers.js";
import { RUN } from "../../lib/marble/run.js";
import { BALL_R as R } from "../../lib/marble/track.js";
import { FOREST, H, ORANGE, W } from "../../theme.js";
import { contraption } from "./contraption.js";
import { lamps } from "./lamps.js";

const SHADOW = { dx: 6, dy: 9, radius: 10, opacity: 0.34 };
const ROUND: Vec2 = [1, 1];

/** One take: a ball runs a paper contraption and switches on every lamp it passes. */
export const marble = defineComposition({
  name: "marble",
  build: () => {
    const { pad, cup } = RUN;
    const rows = [];
    for (let y = 40; y < H; y += 80) rows.push(`M 40 ${y} L ${W} ${y}`);
    const dots = path(rows.join(" "), { stroke: "#155a45", width: 10, stroke_dash: [0, 80] });

    const [start, ...course] = RUN.path.map(([f, x, y]) => key(f, [x, y]));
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
    const ball = n.shape({
      geometry_kind: "ellipse",
      position: keyframes(frame, ease.linear, start!, ...course).sub([R, R]),
      width: 2 * R,
      height: 2 * R,
      anchor: [R, 2 * R],
      scale: squash,
      fill_paint: ORANGE,
    });

    const { still, plate, front } = contraption();
    const { sockets, lit, halo } = lamps();
    const moving = n.motion_blur({ samples: 12, source: stack(plate, ball, ...front) });
    return stack(
      bg(FOREST),
      dots,
      sockets,
      shadow(stack(...still), SHADOW),
      halo,
      lit,
      shadow(moving, SHADOW),
    );
  },
});
