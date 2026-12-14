import { defineComposition, expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";
import { fill, rect, render, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { FOREST, GREEN, INK, MINT, ORANGE, PAPER, PINK, RED, W, YELLOW } from "../theme.js";

const CYCLE = [INK, RED, PINK, ORANGE, YELLOW, GREEN, FOREST, PINK, INK, ORANGE, MINT, RED];
const [STRIPES, PITCH, THICKNESS] = [26, 68, 36];
/** Displacement passes: many small pulls keep the stripes' edges smooth. */
const PASSES = 6;

/** Two unrelated noises in red and green, to pull pixels sideways and down. */
function pullMap(evolution: Expr<number>): Raster {
  const noise = { scale: 620, octaves: 2, seed: 3, evolution };
  return n.channels({
    source: n.fractal_noise(noise),
    other: n.fractal_noise({ ...noise, offset_x: 3100, offset_y: 1700 }),
    red: "source_luma",
    green: "other_luma",
    blue: "zero",
  });
}

function scene(): Raster {
  const stripes = Array.from({ length: STRIPES }, (_, i) =>
    fill(rect(-300, -300 + i * PITCH, W + 600, THICKNESS), CYCLE[i % CYCLE.length]!),
  );
  const pull = e.tween(60, 310, 0, 44, "in_out_cubic").div(PASSES);
  let pulled = stack(bg(PAPER), render(...stripes));
  for (let i = 0; i < PASSES; i++) {
    pulled = n.displacement_map({
      amount_x: pull.mul(0.35),
      amount_y: pull,
      channel_x: "red",
      channel_y: "green",
      source: pulled,
      map: pullMap(e.frame.mul(0.006).add(i * 0.02)),
    });
  }
  return stack(bg(PAPER), pulled);
}

/** Stripes pulled like cloth by displacement maps. */
export const cloth = defineComposition({ name: "cloth", root: scene() });
