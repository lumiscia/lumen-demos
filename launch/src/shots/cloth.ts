import {
  defineComposition,
  frame,
  inOutCubic,
  nodes as n,
  progress,
  type Expr,
} from "@lumiscia/lumen-shared";
import { bg, rect, stack, type Layer } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import { FOREST, GREEN, INK, MINT, ORANGE, PAPER, PINK, RED, W, YELLOW } from "../theme.js";

const CYCLE = [INK, RED, PINK, ORANGE, YELLOW, GREEN, FOREST, PINK, INK, ORANGE, MINT, RED];
const PASSES = 6;

/** Two fractal noises packed into red and green, for displacement_map. */
function rgMap(scale: number, evolution: Expr<number>, seed = 3, octaves = 2): Layer {
  const noise = { scale, octaves, seed, evolution };
  const a = n.fractal_noise(noise);
  const b = n.fractal_noise({ ...noise, offset_x: 3100, offset_y: 1700 });
  return n.merge({
    base: n.merge({ base: a, overlay: bg("#ff0000"), blend_mode: "multiply" }),
    overlay: n.merge({ base: b, overlay: bg("#00ff00"), blend_mode: "multiply" }),
    blend_mode: "add",
  });
}

/** Stripes pulled like cloth by displacement maps, in small steps so the edges stay smooth. */
export const cloth = defineComposition({
  name: "cloth",
  build: () => {
    const stripes = Array.from({ length: 26 }, (_, i) =>
      rect(-300, -300 + i * 68, W + 600, 36, CYCLE[i % CYCLE.length]!),
    );
    const amount = inOutCubic(progress(0, 44))
      .mul(fixed(250 / PASSES, 1))
      .add(fixed(60 / PASSES, 1));
    let source = stack(bg(PAPER), ...stripes);
    for (let i = 0; i < PASSES; i++) {
      source = n.displacement_map({
        amount_x: amount.mul(0.35),
        amount_y: amount,
        channel_x: "red",
        channel_y: "green",
        source,
        map: rgMap(620, frame.mul(0.006).add(i * 0.02)),
      });
    }
    return stack(bg(PAPER), source);
  },
});
