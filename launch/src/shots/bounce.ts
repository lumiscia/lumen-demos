import {
  defineComposition,
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  outCubic,
  progress,
  vec2,
  when,
  type Vec2,
} from "@lumiscia/lumen-sdk";
import { circle, fill, group, rect, render, shadowed } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { nonEmpty } from "../lib/keys.js";
import { FOREST, H, MINT, ORANGE, PAPER, PINK, W, YELLOW } from "../theme.js";

const FLOOR = 780;
const D = 240;
/** The frame of each landing and the x it lands at. */
const LANDINGS = [
  [0, 180],
  [17, 640],
  [31, 1050],
  [42, 1380],
  [50, 1610],
] as const;
/** The height of the ball's top at each apex between landings. */
const APEXES = [250, 520, 700, 790];
const STRETCH: Vec2 = [0.92, 1.1];
const ROUND: Vec2 = [1, 1];

/** The frame halfway between landing `i` and the next. */
const apexAt = (i: number) => (LANDINGS[i]![0] + LANDINGS[i + 1]![0]) / 2;

/** A ball with squash, stretch and true motion blur. */
export const bounce = defineComposition({
  name: "bounce",
  build: () => {
    const height = LANDINGS.flatMap(([f], i) => [
      key(f, FLOOR, ease.outQuad),
      ...(i < APEXES.length ? [key(apexAt(i), APEXES[i]!, ease.inQuad)] : []),
    ]);
    const squash = LANDINGS.flatMap(([f], i) => [
      key(f - 2, STRETCH),
      key(f, [1.28, 0.72]),
      key(f + 3, STRETCH),
      ...(i < APEXES.length ? [key(apexAt(i), ROUND)] : []),
    ]);
    const y = keyframes(frame, ...nonEmpty(height));
    const x = progress(0, 54).mul(1540).add(180);
    const ball = n.shape_2d({
      geometry_kind: "ellipse",
      position: vec2(x.sub(D / 2), y.sub(D)),
      width: D,
      height: D,
      anchor: [D / 2, D],
      scale: keyframes(frame, ease.inOutQuad, ...nonEmpty(squash)),
    });

    // The ball's shadow on the floor grows and darkens as it comes down.
    const near = y.sub(FLOOR).div(560).add(1);
    const cast = n.shape_2d({
      geometry_kind: "ellipse",
      position: vec2(x.sub(near.mul(150)), FLOOR + 26),
      width: near.mul(300),
      height: near.mul(44),
    });
    const marks = LANDINGS.map(([f, at]) => {
      const w = outCubic(progress(f, f + 26))
        .mul(300)
        .add(12);
      const mark = n.shape_2d({
        position: vec2(at, FLOOR + 96).sub(vec2(w.div(2), 0)),
        width: w,
        height: 10,
        border_radius: 5,
      });
      return fill(mark, MINT, {
        opacity: when(frame.gte(f), progress(f + 4, f + 30).oneMinus(), 0),
      });
    });

    const sun = n.glow({
      threshold: 0.3,
      radius: 70,
      intensity: 0.35,
      edge: "transparent",
      source: render(fill(circle(1500, FLOOR + 30, 620), YELLOW)),
    });
    const scenery = shadowed(
      group(
        fill(rect(250, FLOOR - 330, 190, 330, { border_radius: 95 }), PINK),
        fill(rect(520, FLOOR - 170, 120, 170, { border_radius: 60 }), PAPER),
      ),
      { dx: 10, dy: 6 },
    );
    return stack(
      bg(MINT),
      sun,
      render(
        scenery,
        fill(rect(0, FLOOR, W, H - FLOOR), FOREST),
        fill(cast, "#06261c", { opacity: near.mul(0.75) }),
        ...marks,
      ),
      n.motion_blur({ samples: 12, source: render(fill(ball, ORANGE)) }),
    );
  },
});
