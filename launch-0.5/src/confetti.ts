import type { NodeReference } from "@lumiscia/lumen-shared";
import { expr, type Clock } from "./clock.js";
import type { Graph } from "./graph.js";
import { H, W, type Hex } from "./palette.js";
import { Random } from "./random.js";

/** Small drifting dots that keep a sparse frame from feeling empty. */
export function confetti(
  g: Graph,
  t: Clock,
  seed: number,
  n: number,
  colors: readonly Hex[],
  sizes: readonly number[] = [10, 14, 18, 26],
): NodeReference {
  const rnd = new Random(seed);
  const dots = Array.from({ length: n }, (_, i) => {
    const x = rnd.uniform(30, W - 30);
    const y = rnd.uniform(30, H - 30);
    const d = rnd.choice(sizes);
    const drift = `vec2(14 * noise(${seed + i}, ${t.L} * 0.03), 14 * noise(${seed + i + 500}, ${t.L} * 0.03))`;
    return g.shape({
      geometry_kind: "ellipse",
      position: expr(`vec2(${(x - d / 2).toFixed(0)}, ${(y - d / 2).toFixed(0)}) + ${drift}`),
      width: d,
      height: d,
      fill_paint: rnd.choice(colors),
    });
  });
  return g.stack(...dots);
}
