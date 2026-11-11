import { expr } from "../clock.js";
import type { Graph, Shot } from "../graph.js";
import type { NodeReference } from "@lumiscia/lumen-shared";
import { FOREST, GREEN, INK, MINT, ORANGE, PAPER, PINK, RED, W, YELLOW } from "../palette.js";

const CYCLE = [INK, RED, PINK, ORANGE, YELLOW, GREEN, FOREST, PINK, INK, ORANGE, MINT, RED];

/** Two fractal noises packed into red and green, for displacement_map. */
function rgMap(
  g: Graph,
  scale: number,
  evolution: `=${string}`,
  seed = 3,
  octaves = 2,
): NodeReference {
  const a = g.add({ type: "fractal_noise", params: { scale, octaves, seed, evolution } });
  const b = g.add({
    type: "fractal_noise",
    params: { scale, octaves, seed, evolution, offset_x: 3100, offset_y: 1700 },
  });
  return g.merge(
    g.merge(a, g.bg("#ff0000"), { blend_mode: "multiply" }),
    g.merge(b, g.bg("#00ff00"), { blend_mode: "multiply" }),
    { blend_mode: "add" },
  );
}

/** Stripes pulled like cloth by displacement maps, in small steps so the edges stay smooth. */
export const cloth: Shot = (g, t) => {
  const stripes = Array.from({ length: 26 }, (_, i) =>
    g.rect(-300, -300 + i * 68, W + 600, 36, CYCLE[i % CYCLE.length]!),
  );
  let source = g.stack(g.bg(PAPER), ...stripes);
  const passes = 6;
  const amount = `(${(60 / passes).toFixed(1)} + ${(250 / passes).toFixed(1)} * ${t.ez(0, 44, "in_out_cubic")})`;
  for (let i = 0; i < passes; i++) {
    const map = rgMap(g, 620, expr(`${t.L} * 0.006 + ${i * 0.02}`));
    source = g.add({
      type: "displacement_map",
      params: {
        amount_x: expr(`0.35 * ${amount}`),
        amount_y: expr(amount),
        channel_x: "red",
        channel_y: "green",
      },
      inputs: { source, map },
    });
  }
  return g.stack(g.bg(PAPER), source);
};
